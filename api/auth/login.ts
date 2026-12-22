import type { IncomingMessage, ServerResponse } from 'node:http';
import {
    clientIp,
    createSessionToken,
    isAuthConfigured,
    setSessionCookie,
    verifyCredentials,
} from '../_lib/auth.js';
import { readJson, sendJson } from '../_lib/http.js';

/** Simple in-memory brute-force guard (per serverless instance). */
const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 6;

function isRateLimited(ip: string): boolean {
    const record = attempts.get(ip);
    if (!record) return false;
    if (Date.now() > record.resetAt) {
        attempts.delete(ip);
        return false;
    }
    return record.count >= MAX_ATTEMPTS;
}

function recordFailure(ip: string): void {
    const record = attempts.get(ip);
    if (!record || Date.now() > record.resetAt) {
        attempts.set(ip, { count: 1, resetAt: Date.now() + WINDOW_MS });
    } else {
        record.count += 1;
    }
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return sendJson(res, 405, { error: 'Method not allowed' });
    }
    try {
        if (!isAuthConfigured()) {
            return sendJson(res, 503, {
                error: 'Admin login is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD_HASH and AUTH_SECRET.',
            });
        }
        const ip = clientIp(req);
        if (isRateLimited(ip)) {
            return sendJson(res, 429, { error: 'Too many attempts. Try again in a few minutes.' });
        }

        const body = await readJson<{ username?: string; password?: string }>(req);
        const username = String(body.username || '').trim();
        const password = String(body.password || '');

        if (!username || !password || !verifyCredentials(username, password)) {
            recordFailure(ip);
            return sendJson(res, 401, { error: 'Access Denied: Invalid Credentials' });
        }

        attempts.delete(ip);
        const token = await createSessionToken(username);
        if (!token) return sendJson(res, 500, { error: 'Session could not be created' });
        setSessionCookie(res, token);
        return sendJson(res, 200, { ok: true, username });
    } catch (error: any) {
        console.error('[api/auth/login]', error);
        return sendJson(res, 500, { error: 'Login failed' });
    }
}
