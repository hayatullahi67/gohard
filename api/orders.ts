import type { IncomingMessage, ServerResponse } from 'node:http';
import { ensureSchema, ORDER_COLUMNS, query } from './_lib/db.js';
import { requireAdmin } from './_lib/auth.js';
import { getQuery, isUuid, readJson, sendJson } from './_lib/http.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
    try {
        await ensureSchema();
        const params = getQuery(req);
        const id = params.get('id');

        if (req.method === 'GET') {
            // Order history is private — admin session required.
            if (!(await requireAdmin(req, res))) return;
            if (id) {
                if (!isUuid(id)) return sendJson(res, 400, { error: 'Invalid order id' });
                const rows = await query(`SELECT ${ORDER_COLUMNS} FROM orders WHERE id = $1`, [id]);
                if (!rows.length) return sendJson(res, 404, { error: 'Order not found' });
                return sendJson(res, 200, rows[0]);
            }
            const rows = await query(`SELECT ${ORDER_COLUMNS} FROM orders ORDER BY created_at DESC`);
            return sendJson(res, 200, rows);
        }

        if (req.method === 'POST') {
            const body = await readJson<Record<string, any>>(req);
            if (!body.customer_name || !String(body.customer_name).trim()) {
                return sendJson(res, 400, { error: 'customer_name is required' });
            }
            const items = Array.isArray(body.items) ? body.items : [];
            const rows = await query(
                `INSERT INTO orders (customer_name, email, phone, whatsapp, address, state, total_amount, status, items, payment_reference)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
                 RETURNING ${ORDER_COLUMNS}`,
                [
                    String(body.customer_name).trim(),
                    body.email ?? null,
                    body.phone ?? null,
                    body.whatsapp ?? null,
                    body.address ?? null,
                    body.state ?? null,
                    Number(body.total_amount) || 0,
                    body.status || 'Pending',
                    JSON.stringify(items),
                    body.payment_reference ?? null,
                ],
            );
            // Reduce stock for each ordered item (server-side, so the public can't PATCH products directly).
            for (const item of items) {
                const productId = item && (item.id || item.product_id);
                const qty = Math.max(1, parseInt(String(item?.quantity ?? 1), 10) || 1);
                if (!isUuid(productId)) continue;
                try {
                    await query(
                        'UPDATE products SET stock_quantity = GREATEST(0, stock_quantity - $1) WHERE id = $2',
                        [qty, productId],
                    );
                } catch (stockError) {
                    console.error('[api/orders] stock update failed for', productId, stockError);
                }
            }
            return sendJson(res, 201, rows[0]);
        }

        if (req.method === 'PATCH' || req.method === 'PUT') {
            if (!(await requireAdmin(req, res))) return;
            if (!isUuid(id)) return sendJson(res, 400, { error: 'Invalid order id' });
            const body = await readJson<Record<string, any>>(req);
            if (!body.status || !String(body.status).trim()) return sendJson(res, 400, { error: 'status is required' });
            const rows = await query(
                `UPDATE orders SET status = $1 WHERE id = $2 RETURNING id, status, created_at`,
                [String(body.status), id],
            );
            if (!rows.length) return sendJson(res, 404, { error: 'Order not found' });
            return sendJson(res, 200, rows[0]);
        }

        res.setHeader('Allow', 'GET, POST, PATCH');
        return sendJson(res, 405, { error: 'Method not allowed' });
    } catch (error: any) {
        console.error('[api/orders]', error);
        return sendJson(res, 500, { error: error?.message || 'Orders API error' });
    }
}
