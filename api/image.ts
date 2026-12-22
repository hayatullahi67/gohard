import type { IncomingMessage, ServerResponse } from 'node:http';
import { getObject } from './_lib/s3.js';
import { getQuery, sendJson } from './_lib/http.js';

const KEY_RE = /^[A-Za-z0-9._\-\/]+$/;

/** Streams product images from Neon Object Storage (works for private and public buckets). */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.setHeader('Allow', 'GET, HEAD');
        return sendJson(res, 405, { error: 'Method not allowed' });
    }
    try {
        const key = getQuery(req).get('key') || '';
        if (!key || !KEY_RE.test(key) || key.includes('..')) {
            return sendJson(res, 400, { error: 'Invalid key' });
        }
        const { bytes, contentType } = await getObject(key);
        res.statusCode = 200;
        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Length', String(bytes.length));
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.end(req.method === 'HEAD' ? undefined : bytes);
    } catch (error: any) {
        const name = error?.name || error?.Code || '';
        if (name === 'NoSuchKey' || name === 'NotFound' || error?.$metadata?.httpStatusCode === 404) {
            return sendJson(res, 404, { error: 'Image not found' });
        }
        console.error('[api/image]', error);
        return sendJson(res, 500, { error: error?.message || 'Image fetch failed' });
    }
}
