import type { IncomingMessage, ServerResponse } from 'node:http';

/** Read the raw request body as a Buffer (works in Vercel Functions and in the Vite dev middleware). */
export async function readRawBody(req: IncomingMessage): Promise<Buffer> {
    const preParsed = (req as any).body;
    if (preParsed !== undefined) {
        if (Buffer.isBuffer(preParsed)) return preParsed;
        if (typeof preParsed === 'string') return Buffer.from(preParsed);
        return Buffer.from(JSON.stringify(preParsed));
    }

    const chunks: Buffer[] = [];
    for await (const chunk of req) {
        chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer));
    }
    return Buffer.concat(chunks);
}

export async function readJson<T = any>(req: IncomingMessage): Promise<T> {
    const raw = await readRawBody(req);
    if (!raw.length) return {} as T;
    return JSON.parse(raw.toString('utf8')) as T;
}

export function sendJson(res: ServerResponse, status: number, payload: unknown): void {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(payload));
}

export function getQuery(req: IncomingMessage): URLSearchParams {
    const url = new URL(req.url || '/', 'http://localhost');
    return url.searchParams;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
    return typeof value === 'string' && UUID_RE.test(value);
}
