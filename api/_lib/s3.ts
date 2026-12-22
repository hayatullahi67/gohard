import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { ensureEnv } from './env.js';

/**
 * Neon Object Storage (S3-compatible). Server-side only — credentials never reach the browser.
 * Neon requires path-style addressing.
 */
export const STORAGE_BUCKET = process.env.STORAGE_BUCKET || 'gohard';

let client: S3Client | null = null;

export function getS3(): S3Client {
    if (!client) {
        ensureEnv();
        const endpoint = process.env.AWS_ENDPOINT_URL_S3;
        const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
        const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
        if (!endpoint || !accessKeyId || !secretAccessKey) {
            throw new Error('Neon Object Storage env vars are not configured (AWS_ENDPOINT_URL_S3 / AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY)');
        }
        client = new S3Client({
            region: process.env.AWS_REGION || 'eu-central-1',
            endpoint,
            forcePathStyle: true, // required by Neon Object Storage
            credentials: { accessKeyId, secretAccessKey },
        });
    }
    return client;
}

/**
 * URL persisted in Postgres `image_url`.
 * Default: same-origin proxy (/api/image?key=…) that works for private AND public buckets.
 * If STORAGE_PUBLIC_URL is set (e.g. https://cdn.example.com or the bucket's public base), use it directly.
 */
export function publicUrlForKey(key: string): string {
    const base = process.env.STORAGE_PUBLIC_URL;
    if (base) return `${base.replace(/\/$/, '')}/${key}`;
    return `/api/image?key=${encodeURIComponent(key)}`;
}

export async function putObject(key: string, body: Buffer, contentType: string): Promise<void> {
    await getS3().send(
        new PutObjectCommand({
            Bucket: STORAGE_BUCKET,
            Key: key,
            Body: body,
            ContentType: contentType,
            CacheControl: 'public, max-age=31536000, immutable',
        }),
    );
}

export async function getObject(key: string) {
    const result = await getS3().send(new GetObjectCommand({ Bucket: STORAGE_BUCKET, Key: key }));
    const bytes = await result.Body?.transformToByteArray();
    return { bytes: bytes ? Buffer.from(bytes) : Buffer.alloc(0), contentType: result.ContentType || 'application/octet-stream' };
}

export async function deleteObject(key: string): Promise<void> {
    try {
        await getS3().send(new DeleteObjectCommand({ Bucket: STORAGE_BUCKET, Key: key }));
    } catch {
        // best-effort cleanup
    }
}
