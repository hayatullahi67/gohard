import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSession } from '../_lib/auth.js';
import { sendJson } from '../_lib/http.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
    const session = await getSession(req);
    return sendJson(res, 200, { authenticated: !!session, username: session?.username || null });
}
