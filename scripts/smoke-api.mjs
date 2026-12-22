/**
 * End-to-end smoke test against the local dev API (npm run dev must be running).
 * Creates temp rows + one uploaded image, verifies each endpoint, then cleans up.
 * Usage: node --env-file=.env scripts/smoke-api.mjs
 */
import { readFile } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';

const BASE = 'http://localhost:3000';
const sql = neon(process.env.DATABASE_URL);
let uploadedKey = null;
let productId = null;
let orderId = null;

const log = (label, ok, extra = '') => console.log(`${ok ? 'PASS' : 'FAIL'}  ${label} ${extra}`);

try {
    // 1. Upload
    const file = await readFile(new URL('../assets/image1.jpeg', import.meta.url));
    const up = await fetch(`${BASE}/api/upload`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg', 'x-file-name': 'smoke.jpg' }, body: file });
    const upJson = await up.json();
    uploadedKey = upJson.key;
    log('POST /api/upload', up.status === 201 && !!upJson.url, JSON.stringify(upJson));

    // 2. Serve back through proxy
    const img = await fetch(`${BASE}${upJson.url}`);
    log('GET /api/image', img.status === 200 && img.headers.get('content-type')?.startsWith('image/'), `status=${img.status} type=${img.headers.get('content-type')} bytes=${(await img.arrayBuffer()).byteLength}`);

    // 3. Create product
    const created = await fetch(`${BASE}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'SMOKE TEST TEE', category: 'Tops', price: 12345, compare_at_price: 15000, image_url: upJson.url, stock_quantity: 7, tag: 'NEW' }),
    });
    const prod = await created.json();
    productId = prod.id;
    log('POST /api/products', created.status === 201 && prod.price === 12345 && typeof prod.price === 'number' && prod.stock_quantity === 7, JSON.stringify(prod));

    // 4. List + single
    const list = await (await fetch(`${BASE}/api/products`)).json();
    log('GET /api/products', Array.isArray(list) && list.some((p) => p.id === productId), `count=${list.length}`);
    const single = await (await fetch(`${BASE}/api/products?id=${productId}`)).json();
    log('GET /api/products?id', single.name === 'SMOKE TEST TEE');

    // 5. Patch stock
    const patched = await fetch(`${BASE}/api/products?id=${productId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stock_quantity: 5 }) });
    const patchedJson = await patched.json();
    log('PATCH /api/products', patched.status === 200 && patchedJson.stock_quantity === 5, `stock=${patchedJson.stock_quantity}`);

    // 6. Create order
    const orderRes = await fetch(`${BASE}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_name: 'Smoke Tester', email: 'smoke@test.dev', phone: '08000000000', whatsapp: '08000000000', address: '1 Test Street', state: 'Lagos', total_amount: 12345, status: 'Pending', items: [{ id: productId, name: 'SMOKE TEST TEE', price: 12345, quantity: 1 }] }),
    });
    const order = await orderRes.json();
    orderId = order.id;
    log('POST /api/orders', orderRes.status === 201 && order.total_amount === 12345 && Array.isArray(order.items) && order.status === 'Pending', JSON.stringify({ id: order.id, total_amount: order.total_amount, items: order.items }));

    // 7. List orders + status update
    const orders = await (await fetch(`${BASE}/api/orders`)).json();
    log('GET /api/orders', Array.isArray(orders) && orders.some((o) => o.id === orderId), `count=${orders.length}`);
    const st = await fetch(`${BASE}/api/orders?id=${orderId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'Shipped' }) });
    const stJson = await st.json();
    log('PATCH /api/orders', st.status === 200 && stJson.status === 'Shipped', `status=${stJson.status}`);

    // 8. Delete product
    const del = await fetch(`${BASE}/api/products?id=${productId}`, { method: 'DELETE' });
    log('DELETE /api/products', del.status === 200);
    productId = null;
} catch (error) {
    console.error('SMOKE ERROR:', error);
} finally {
    // Cleanup
    if (productId) await sql.query('DELETE FROM products WHERE id = $1', [productId]);
    if (orderId) await sql.query('DELETE FROM orders WHERE id = $1', [orderId]);
    if (uploadedKey) {
        const s3 = new S3Client({
            region: process.env.AWS_REGION || 'eu-central-1',
            endpoint: process.env.AWS_ENDPOINT_URL_S3,
            forcePathStyle: true,
            credentials: { accessKeyId: process.env.AWS_ACCESS_KEY_ID, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY },
        });
        await s3.send(new DeleteObjectCommand({ Bucket: process.env.STORAGE_BUCKET || 'gohard', Key: uploadedKey })).catch(() => {});
    }
    const counts = await sql.query('select (select count(*)::int from products) as products, (select count(*)::int from orders) as orders');
    console.log('Cleanup done. Rows now:', counts[0]);
}
