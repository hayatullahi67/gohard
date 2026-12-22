import { createHmac, createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { sendJson } from './http.js';
import { ensureEnv } from './env.js';
import { ensureSchema, query } from './db.js';

/**
 * Server-side admin auth.
 * - Credentials live ONLY in server env: ADMIN_USERNAME + ADMIN_PASSWORD_HASH (scrypt, see scripts/set-admin-password.mjs).
 * - Sessions are HMAC-signed, HttpOnly, SameSite=Strict cookies (7 days), signed with AUTH_SECRET.
 * - Nothing here is ever bundled into the browser.
 */

export const SESSION_COOKIE = 'ghr_admin';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function getConfig() {
    ensureEnv();
    return {
        username: process.env.ADMIN_USERNAME || '',
        passwordHash: process.env.ADMIN_PASSWORD_HASH || '',
        secret: process.env.AUTH_SECRET || '',
    };
}

export function isAuthConfigured(): boolean {
    const { username, passwordHash, secret } = getConfig();
    return !!(username && passwordHash && secret);
}

function safeEqualString(a: string, b: string): boolean {
    // Hash both first so timingSafeEqual always gets equal-length buffers.
    const da = createHash('sha256').update(a, 'utf8').digest();
    const db = createHash('sha256').update(b, 'utf8').digest();
    return timingSafeEqual(da, db);
}

export function verifyCredentials(username: string, password: string): boolean {
    const { username: cfgUser, passwordHash } = getConfig();
    if (!cfgUser || !passwordHash) return false;

    // Accept both "scrypt:<salt>:<hash>" (current) and legacy "scrypt$<salt>$<hash>" —
    // colons avoid dotenv-expand mangling "$…" when the value is read through Vite's loadEnv.
    const parts = passwordHash.split(/[:\$]/);
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
    const [, saltHex, hashHex] = parts;
    if (!saltHex || !hashHex) return false;

    try {
        const expected = Buffer.from(hashHex, 'hex');
        const actual = scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
        const passOk = expected.length === actual.length && timingSafeEqual(expected, actual);
        const userOk = safeEqualString(username, cfgUser);
        return passOk && userOk;
    } catch {
        return false;
    }
}

function sign(value: string, secret: string): string {
    return createHmac('sha256', secret).update(value).digest('base64url');
}

/** Creates a server-tracked session (DB row) and returns the signed cookie token. */
export async function createSessionToken(username: string): Promise<string | null> {
    const { secret } = getConfig();
    if (!secret) return null;
    await ensureSchema();
    const sid = randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
    await query('INSERT INTO admin_sessions (id, username, expires_at) VALUES ($1, $2, $3)', [sid, username, expiresAt]);
    // Opportunistic cleanup of expired sessions
    query('DELETE FROM admin_sessions WHERE expires_at < now()').catch(() => {});

    const payload = Buffer.from(
        JSON.stringify({ sid, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }),
        'utf8',
    ).toString('base64url');
    return `${payload}.${sign(payload, secret)}`;
}

function parseCookies(req: IncomingMessage): Record<string, string> {
    const header = req.headers.cookie || '';
    const out: Record<string, string> = {};
    for (const part of header.split(';')) {
        const index = part.indexOf('=');
        if (index === -1) continue;
        const key = part.slice(0, index).trim();
        const value = part.slice(index + 1).trim();
        if (key) out[key] = decodeURIComponent(value);
    }
    return out;
}

export interface AdminSession {
    username: string;
}

/** Reads + verifies the signed cookie and confirms the session still exists server-side. */
export async function getSession(req: IncomingMessage): Promise<AdminSession | null> {
    const { secret } = getConfig();
    if (!secret) return null;
    const token = parseCookies(req)[SESSION_COOKIE];
    if (!token) return null;
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return null;

    const expectedSig = sign(payload, secret);
    const a = Buffer.from(signature);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

    try {
        const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        if (!data || typeof data.exp !== 'number' || data.exp < Math.floor(Date.now() / 1000)) return null;
        if (!data.sid) return null;
        await ensureSchema();
        const rows = await query<{ username: string }>(
            'SELECT username FROM admin_sessions WHERE id = $1 AND expires_at > now()',
            [String(data.sid)],
        );
        if (!rows.length) return null;
        return { username: rows[0].username };
    } catch {
        return null;
    }
}

/** Revokes the current session server-side (called by logout). */
export async function destroySession(req: IncomingMessage): Promise<void> {
    const token = parseCookies(req)[SESSION_COOKIE];
    if (!token) return;
    const [payload] = token.split('.');
    try {
        const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        if (data?.sid) {
            await ensureSchema();
            await query('DELETE FROM admin_sessions WHERE id = $1', [String(data.sid)]);
        }
    } catch {
        // malformed cookie — nothing to revoke
    }
}

export function setSessionCookie(res: ServerResponse, token: string): void {
    const secure = process.env.NODE_ENV === 'production' || !!process.env.VERCEL;
    const parts = [
        `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
        'Path=/',
        'HttpOnly',
        'SameSite=Strict',
        `Max-Age=${SESSION_TTL_SECONDS}`,
    ];
    if (secure) parts.push('Secure');
    res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res: ServerResponse): void {
    const secure = process.env.NODE_ENV === 'production' || !!process.env.VERCEL;
    const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Strict', 'Max-Age=0'];
    if (secure) parts.push('Secure');
    res.setHeader('Set-Cookie', parts.join('; '));
}

/** Returns true when the request carries a valid admin session; otherwise sends 401 and returns false. */
export async function requireAdmin(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
    if (await getSession(req)) return true;
    sendJson(res, 401, { error: 'Unauthorized' });
    return false;
}

/** Client IP used for login rate limiting (best effort behind proxies). */
export function clientIp(req: IncomingMessage): string {
    const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    return forwarded || (req.socket && req.socket.remoteAddress) || 'unknown';
}
