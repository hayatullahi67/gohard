import type { IncomingMessage, ServerResponse } from 'node:http';
import { ensureSchema, PRODUCT_COLUMNS, query } from './_lib/db.js';
import { requireAdmin } from './_lib/auth.js';
import { getQuery, isUuid, readJson, sendJson } from './_lib/http.js';

const ALLOWED_FIELDS = ['name', 'category', 'price', 'compare_at_price', 'tag', 'description', 'image_url', 'stock_quantity'] as const;
type ProductField = (typeof ALLOWED_FIELDS)[number];

function pickFields(body: Record<string, any>): Partial<Record<ProductField, any>> {
    const out: Partial<Record<ProductField, any>> = {};
    for (const field of ALLOWED_FIELDS) {
        if (body[field] === undefined) continue;
        let value = body[field];
        if ((field === 'price' || field === 'compare_at_price')) {
            if (value === null || value === '') value = null;
            else value = Number(value);
            if (value !== null && Number.isNaN(value)) throw new Error(`Invalid number for ${field}`);
        }
        if (field === 'stock_quantity') {
            value = parseInt(String(value), 10);
            if (Number.isNaN(value)) throw new Error('Invalid stock_quantity');
        }
        if ((field === 'tag' || field === 'description' || field === 'image_url' || field === 'category') && value === '') {
            value = null;
        }
        out[field] = value;
    }
    return out;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
    try {
        await ensureSchema();
        const params = getQuery(req);
        const id = params.get('id');

        if (req.method === 'GET') {
            if (id) {
                if (!isUuid(id)) return sendJson(res, 400, { error: 'Invalid product id' });
                const rows = await query(`SELECT ${PRODUCT_COLUMNS} FROM products WHERE id = $1`, [id]);
                if (!rows.length) return sendJson(res, 404, { error: 'Product not found' });
                return sendJson(res, 200, rows[0]);
            }
            const rows = await query(`SELECT ${PRODUCT_COLUMNS} FROM products ORDER BY created_at DESC`);
            return sendJson(res, 200, rows);
        }

        if (req.method === 'POST') {
            if (!(await requireAdmin(req, res))) return;
            const body = await readJson<Record<string, any>>(req);
            if (!body.name || !String(body.name).trim()) return sendJson(res, 400, { error: 'Product name is required' });
            const fields = pickFields(body);
            const rows = await query(
                `INSERT INTO products (name, category, price, compare_at_price, image_url, stock_quantity, tag, description)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                 RETURNING ${PRODUCT_COLUMNS}`,
                [
                    String(body.name).trim(),
                    fields.category ?? null,
                    fields.price ?? 0,
                    fields.compare_at_price ?? null,
                    fields.image_url ?? null,
                    fields.stock_quantity ?? 0,
                    fields.tag ?? null,
                    fields.description ?? null,
                ],
            );
            return sendJson(res, 201, rows[0]);
        }

        if (req.method === 'PATCH' || req.method === 'PUT') {
            if (!(await requireAdmin(req, res))) return;
            if (!isUuid(id)) return sendJson(res, 400, { error: 'Invalid product id' });
            const body = await readJson<Record<string, any>>(req);
            const fields = pickFields(body);
            const keys = Object.keys(fields) as ProductField[];
            if (!keys.length) return sendJson(res, 400, { error: 'Nothing to update' });
            const setters = keys.map((key, index) => `${key} = $${index + 1}`).join(', ');
            const values = keys.map((key) => fields[key]);
            values.push(id);
            const rows = await query(
                `UPDATE products SET ${setters} WHERE id = $${keys.length + 1} RETURNING ${PRODUCT_COLUMNS}`,
                values,
            );
            if (!rows.length) return sendJson(res, 404, { error: 'Product not found' });
            return sendJson(res, 200, rows[0]);
        }

        if (req.method === 'DELETE') {
            if (!(await requireAdmin(req, res))) return;
            if (!isUuid(id)) return sendJson(res, 400, { error: 'Invalid product id' });
            const rows = await query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
            if (!rows.length) return sendJson(res, 404, { error: 'Product not found' });
            return sendJson(res, 200, { deleted: true, id });
        }

        res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
        return sendJson(res, 405, { error: 'Method not allowed' });
    } catch (error: any) {
        console.error('[api/products]', error);
        return sendJson(res, 500, { error: error?.message || 'Products API error' });
    }
}
