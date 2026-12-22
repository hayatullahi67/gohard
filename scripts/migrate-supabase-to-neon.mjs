/**
 * One-way migration: Supabase (products + orders + product images) → Neon Postgres + Neon Object Storage.
 * Usage: node --env-file=.env scripts/migrate-supabase-to-neon.mjs
 *
 * - Idempotent: rows are upserted by id (existing Neon rows with the same id are updated).
 * - Product images hosted on Supabase Storage are downloaded and re-uploaded to the Neon bucket;
 *   image_url is rewritten to the /api/image?key=… proxy. Other http(s) URLs are kept as-is.
 */
import { randomBytes } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const SUPABASE_URL = (process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
const DATABASE_URL = process.env.DATABASE_URL;

if (!SUPABASE_URL || !SUPABASE_KEY || !DATABASE_URL) {
    console.error('Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY / DATABASE_URL in env');
    process.exit(1);
}

const sql = neon(DATABASE_URL);
const s3 = new S3Client({
    region: process.env.AWS_REGION || 'eu-central-1',
    endpoint: process.env.AWS_ENDPOINT_URL_S3,
    forcePathStyle: true,
    credentials: { accessKeyId: process.env.AWS_ACCESS_KEY_ID, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY },
});
const BUCKET = process.env.STORAGE_BUCKET || 'gohard';

async function supabaseGet(table) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&order=created_at.asc`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, Accept: 'application/json' },
    });
    if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`Supabase ${table} → HTTP ${res.status} ${body.slice(0, 300)}`);
    }
    return res.json();
}

const EXT_BY_MIME = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'image/svg+xml': 'svg' };

async function migrateImage(url) {
    if (!url || !/^https?:\/\//i.test(url)) return url || null;
    // Only re-host images that live on Supabase storage; external URLs stay untouched.
    if (!/supabase\.(co|in)\//i.test(url) && !url.includes('/storage/v1/object/public/')) return url;
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const type = (res.headers.get('content-type') || 'image/jpeg').split(';')[0].trim().toLowerCase();
        const bytes = Buffer.from(await res.arrayBuffer());
        if (!bytes.length) throw new Error('empty image');
        const ext = EXT_BY_MIME[type] || 'jpg';
        const key = `products/${Date.now()}-${randomBytes(4).toString('hex')}.${ext}`;
        await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: bytes, ContentType: type, CacheControl: 'public, max-age=31536000, immutable' }));
        console.log(`  image migrated → ${key} (${bytes.length} bytes)`);
        return `/api/image?key=${encodeURIComponent(key)}`;
    } catch (error) {
        console.warn(`  ! image migration failed for ${url}: ${error.message} — keeping original URL`);
        return url;
    }
}

async function main() {
    console.log('Reading Supabase…');
    const [products, orders] = await Promise.all([supabaseGet('products'), supabaseGet('orders')]);
    console.log(`Supabase: ${products.length} products, ${orders.length} orders`);

    let productCount = 0;
    for (const p of products) {
        const imageUrl = await migrateImage(p.image_url ?? p.image ?? null);
        await sql.query(
            `INSERT INTO products (id, name, category, price, compare_at_price, tag, description, image_url, stock_quantity, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10::timestamptz, now()))
             ON CONFLICT (id) DO UPDATE SET
               name = EXCLUDED.name, category = EXCLUDED.category, price = EXCLUDED.price,
               compare_at_price = EXCLUDED.compare_at_price, tag = EXCLUDED.tag, description = EXCLUDED.description,
               image_url = EXCLUDED.image_url, stock_quantity = EXCLUDED.stock_quantity`,
            [
                p.id,
                p.name ?? 'Untitled',
                p.category ?? null,
                Number(p.price) || 0,
                p.compare_at_price === null || p.compare_at_price === undefined ? null : Number(p.compare_at_price),
                p.tag ?? null,
                p.description ?? null,
                imageUrl,
                Number.isFinite(Number(p.stock_quantity)) ? Number(p.stock_quantity) : 0,
                p.created_at ?? null,
            ],
        );
        productCount += 1;
    }
    console.log(`Neon products upserted: ${productCount}`);

    let orderCount = 0;
    for (const o of orders) {
        const items = Array.isArray(o.items) ? o.items : [];
        await sql.query(
            `INSERT INTO orders (id, customer_name, email, phone, whatsapp, address, state, total_amount, status, items, payment_reference, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, COALESCE($12::timestamptz, now()))
             ON CONFLICT (id) DO UPDATE SET
               customer_name = EXCLUDED.customer_name, email = EXCLUDED.email, phone = EXCLUDED.phone,
               whatsapp = EXCLUDED.whatsapp, address = EXCLUDED.address, state = EXCLUDED.state,
               total_amount = EXCLUDED.total_amount, status = EXCLUDED.status, items = EXCLUDED.items`,
            [
                o.id,
                o.customer_name ?? 'Customer',
                o.email ?? null,
                o.phone ?? null,
                o.whatsapp ?? null,
                o.address ?? null,
                o.state ?? null,
                Number(o.total_amount) || 0,
                o.status ?? 'Pending',
                JSON.stringify(items),
                o.payment_reference ?? null,
                o.created_at ?? null,
            ],
        );
        orderCount += 1;
    }
    console.log(`Neon orders upserted: ${orderCount}`);

    const [counts] = await sql.query('select (select count(*)::int from products) as products, (select count(*)::int from orders) as orders');
    console.log('Neon totals:', counts);
}

main().catch((error) => {
    console.error('MIGRATION FAILED:', error?.message || error);
    process.exit(1);
});
