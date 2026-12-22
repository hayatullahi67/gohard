import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomBytes } from 'node:crypto';
import { putObject, publicUrlForKey } from './_lib/s3.js';
import { requireAdmin } from './_lib/auth.js';
import { readRawBody, sendJson } from './_lib/http.js';

const MIME_EXT: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/avif': 'avif',
    'image/svg+xml': 'svg',
};

const MAX_BYTES = 4 * 1024 * 1024; // keep under Vercel's 4.5MB request body limit

export default async function handler(req: IncomingMessage, res: ServerResponse) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return sendJson(res, 405, { error: 'Method not allowed' });
    }
    if (!(await requireAdmin(req, res))) return;
    try {
        const contentType = String(req.headers['content-type'] || 'application/octet-stream').split(';')[0].trim().toLowerCase();
        if (!contentType.startsWith('image/')) {
            return sendJson(res, 400, { error: 'Only image uploads are allowed' });
        }
        const body = await readRawBody(req);
        if (!body.length) return sendJson(res, 400, { error: 'Empty upload' });
        if (body.length > MAX_BYTES) return sendJson(res, 413, { error: 'Image too large (max 4MB)' });

        const ext = MIME_EXT[contentType] || 'bin';
        const key = `products/${Date.now()}-${randomBytes(4).toString('hex')}.${ext}`;

        await putObject(key, body, contentType);

        return sendJson(res, 201, { key, url: publicUrlForKey(key) });
    } catch (error: any) {
        console.error('[api/upload]', error);
        return sendJson(res, 500, { error: error?.message || 'Upload failed' });
    }
}
