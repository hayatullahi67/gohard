/**
 * Quick Neon connectivity check: `node --env-file=.env scripts/check-neon.mjs`
 * Verifies Postgres (creates tables if missing) and Object Storage credentials.
 */
import { neon } from '@neondatabase/serverless';
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';

const sql = neon(process.env.DATABASE_URL);
const rows = await sql.query('select current_database() as db, now() as now');
console.log('Postgres OK:', rows[0]);

await sql.query(`
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text,
  price numeric(12,2) NOT NULL DEFAULT 0,
  compare_at_price numeric(12,2),
  tag text,
  description text,
  image_url text,
  stock_quantity integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
)`);
await sql.query(`
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  email text,
  phone text,
  whatsapp text,
  address text,
  state text,
  total_amount numeric(12,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Pending',
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  payment_reference text,
  created_at timestamptz NOT NULL DEFAULT now()
)`);
const counts = await sql.query('select (select count(*)::int from products) as products, (select count(*)::int from orders) as orders');
console.log('Tables ready:', counts[0]);

const s3 = new S3Client({
    region: process.env.AWS_REGION || 'eu-central-1',
    endpoint: process.env.AWS_ENDPOINT_URL_S3,
    forcePathStyle: true,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});
const bucket = process.env.STORAGE_BUCKET || 'gohard';
try {
    const listed = await s3.send(new ListObjectsV2Command({ Bucket: bucket, MaxKeys: 3 }));
    console.log('Storage OK: bucket', bucket, 'objects:', (listed.Contents || []).map((o) => o.Key));
} catch (e) {
    console.log('Storage ERR:', e.name, e.message);
}
