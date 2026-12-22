import type { IncomingMessage, ServerResponse } from 'node:http';
import { sendJson } from '../_lib/http';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
    const h = process.env.ADMIN_PASSWORD_HASH || '';
    const parts = h.split(/[:\$]/);
    return sendJson(res, 200, {
        hasUser: !!process.env.ADMIN_USERNAME,
        userLen: (process.env.ADMIN_USERNAME || '').length,
        hashLen: h.length,
        hashPrefix: h.slice(0, 12),
        parts: parts.length,
        scheme: parts[0],
        saltLen: (parts[1] || '').length,
        hashHexLen: (parts[2] || '').length,
        hashHasNonHex: /[^0-9a-f]/i.test(parts[2] || ''),
        secretLen: (process.env.AUTH_SECRET || '').length,
        secretHasDollar: (process.env.AUTH_SECRET || '').includes('$'),
    });
}
