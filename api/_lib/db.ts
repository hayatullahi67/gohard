import { neon } from '@neondatabase/serverless';
import { ensureEnv } from './env.js';

/**
 * Neon Postgres access (server-side only).
 * Uses the pooled DATABASE_URL over Neon's HTTP driver — no TCP pool to manage in serverless.
 */
let cached: ReturnType<typeof neon> | null = null;

export function getSql() {
    ensureEnv();
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not configured');
    if (!cached) cached = neon(url);
    return cached;
}

export async function query<T = any>(text: string, params: unknown[] = []): Promise<T[]> {
    const sql = getSql();
    const rows = await sql.query(text, params as any[]);
    return rows as unknown as T[];
}

/* ---------- Auto-apply schema (idempotent) ---------- */
const SCHEMA_STATEMENTS = [
    `CREATE TABLE IF NOT EXISTS products (
        id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name             text NOT NULL,
        category         text,
        price            numeric(12,2) NOT NULL DEFAULT 0,
        compare_at_price numeric(12,2),
        tag              text,
        description      text,
        image_url        text,
        stock_quantity   integer NOT NULL DEFAULT 0,
        created_at       timestamptz NOT NULL DEFAULT now()
    )`,
    `CREATE TABLE IF NOT EXISTS orders (
        id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        customer_name     text NOT NULL,
        email             text,
        phone             text,
        whatsapp          text,
        address           text,
        state             text,
        total_amount      numeric(12,2) NOT NULL DEFAULT 0,
        status            text NOT NULL DEFAULT 'Pending',
        items             jsonb NOT NULL DEFAULT '[]'::jsonb,
        payment_reference text,
        created_at        timestamptz NOT NULL DEFAULT now()
    )`,
    `CREATE TABLE IF NOT EXISTS admin_sessions (
        id          text PRIMARY KEY,
        username    text NOT NULL,
        expires_at  timestamptz NOT NULL,
        created_at  timestamptz NOT NULL DEFAULT now()
    )`,
    `CREATE INDEX IF NOT EXISTS products_created_at_idx ON products (created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS orders_created_at_idx   ON orders   (created_at DESC)`,
];

let schemaPromise: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
    if (!schemaPromise) {
        schemaPromise = (async () => {
            for (const statement of SCHEMA_STATEMENTS) {
                await query(statement);
            }
        })().catch((error) => {
            schemaPromise = null; // allow retry on next request
            throw error;
        });
    }
    return schemaPromise;
}

/* ---------- Row mappers ---------- */
export const PRODUCT_COLUMNS = `
    id, name, category,
    price::float8 AS price,
    compare_at_price::float8 AS compare_at_price,
    tag, description, image_url, stock_quantity, created_at
`;

export const ORDER_COLUMNS = `
    id, customer_name, email, phone, whatsapp, address, state,
    total_amount::float8 AS total_amount,
    status, items, payment_reference, created_at
`;
