import type { IncomingMessage, ServerResponse } from 'node:http';
import { clearSessionCookie, destroySession } from '../_lib/auth.js';
import { sendJson } from '../_lib/http.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return sendJson(res, 405, { error: 'Method not allowed' });
    }
    await destroySession(req); // revoke server-side so the old cookie is useless even if copied
    clearSessionCookie(res);
    return sendJson(res, 200, { ok: true });
}
