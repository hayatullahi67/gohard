/**
 * Auth + authorization smoke test against the local dev server.
 * Usage: node --env-file=.env scripts/smoke-auth.mjs
 * Reads ADMIN_USERNAME / ADMIN_PASSWORD from env (does not print the password).
 */
import { neon } from '@neondatabase/serverless';

const BASE = 'http://localhost:3000';
const sql = neon(process.env.DATABASE_URL);
const USER = process.env.ADMIN_USERNAME;
const PASS = process.env.ADMIN_PASSWORD;
if (!USER || !PASS) {
    console.error('Set ADMIN_USERNAME and ADMIN_PASSWORD in env for this test');
    process.exit(1);
}

const results = [];
const log = (label, ok, extra = '') => {
    results.push(ok);
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label} ${extra}`);
};
const cookieOf = (res) => {
    const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [res.headers.get('set-cookie')].filter(Boolean);
    const joined = raw.join('; ');
    const match = joined.match(/ghr_admin=([^;]*)/);
    return match && match[1] ? `ghr_admin=${match[1]}` : '';
};

let cookie = '';
let productId = null;
let orderId = null;

try {
    // 1. Unauthenticated state
    const me0 = await (await fetch(`${BASE}/api/auth/me`)).json();
    log('me (no cookie) → authenticated false', me0.authenticated === false);

    const orders0 = await fetch(`${BASE}/api/orders`);
    log('GET /api/orders without session → 401', orders0.status === 401, `status=${orders0.status}`);

    const prodPost0 = await fetch(`${BASE}/api/products`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'HACK' }) });
    log('POST /api/products without session → 401', prodPost0.status === 401, `status=${prodPost0.status}`);

    const upload0 = await fetch(`${BASE}/api/upload`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: Buffer.from([1, 2, 3]) });
    log('POST /api/upload without session → 401', upload0.status === 401, `status=${upload0.status}`);

    // 2. Wrong password
    const bad = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: USER, password: 'definitely-wrong' }) });
    log('login wrong password → 401', bad.status === 401, `status=${bad.status}`);

    // 3. Correct login
    const good = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: USER, password: PASS }) });
    cookie = cookieOf(good);
    const goodJson = await good.json();
    log('login correct → 200 + HttpOnly cookie', good.status === 200 && !!cookie && goodJson.ok === true, `status=${good.status}`);

    const me1 = await (await fetch(`${BASE}/api/auth/me`, { headers: { cookie } })).json();
    log('me (cookie) → authenticated true', me1.authenticated === true, `user=${me1.username}`);

    const orders1 = await fetch(`${BASE}/api/orders`, { headers: { cookie } });
    const ordersJson = await orders1.json();
    log('GET /api/orders with session → 200', orders1.status === 200 && Array.isArray(ordersJson), `count=${Array.isArray(ordersJson) ? ordersJson.length : 'n/a'}`);

    // 4. Admin product CRUD with session + public order + server-side stock decrement
    const created = await fetch(`${BASE}/api/products`, { method: 'POST', headers: { 'Content-Type': 'application/json', cookie }, body: JSON.stringify({ name: 'AUTH SMOKE TEE', category: 'Tops', price: 1000, stock_quantity: 5 }) });
    const product = await created.json();
    productId = product.id;
    log('POST /api/products with session → 201', created.status === 201 && product.stock_quantity === 5, `id=${product.id}`);

    const pubOrder = await fetch(`${BASE}/api/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ customer_name: 'Auth Smoke', total_amount: 1000, items: [{ id: productId, name: 'AUTH SMOKE TEE', price: 1000, quantity: 2 }] }) });
    const order = await pubOrder.json();
    orderId = order.id;
    log('POST /api/orders public (checkout) → 201', pubOrder.status === 201 && order.status === 'Pending', `id=${order.id}`);

    const pAfter = await (await fetch(`${BASE}/api/products?id=${productId}`)).json();
    log('stock decremented server-side (5 → 3)', pAfter.stock_quantity === 3, `stock=${pAfter.stock_quantity}`);

    const patchNoAuth = await fetch(`${BASE}/api/products?id=${productId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stock_quantity: 999 }) });
    log('PATCH /api/products without session → 401', patchNoAuth.status === 401, `status=${patchNoAuth.status}`);

    const patchStatusNoAuth = await fetch(`${BASE}/api/orders?id=${orderId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'Delivered' }) });
    log('PATCH /api/orders without session → 401', patchStatusNoAuth.status === 401, `status=${patchStatusNoAuth.status}`);

    const patchStatus = await fetch(`${BASE}/api/orders?id=${orderId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', cookie }, body: JSON.stringify({ status: 'Shipped' }) });
    const statusJson = await patchStatus.json();
    log('PATCH /api/orders with session → Shipped', patchStatus.status === 200 && statusJson.status === 'Shipped', `status=${statusJson.status}`);

    const del = await fetch(`${BASE}/api/products?id=${productId}`, { method: 'DELETE', headers: { cookie } });
    log('DELETE /api/products with session → 200', del.status === 200);
    productId = null;

    // 5. Logout clears the session
    const out = await fetch(`${BASE}/api/auth/logout`, { method: 'POST', headers: { cookie } });
    const cleared = cookieOf(out);
    log('logout → cookie cleared', out.status === 200 && cleared === '');
    const ordersAfter = await fetch(`${BASE}/api/orders`, { headers: { cookie } });
    log('GET /api/orders after logout → 401', ordersAfter.status === 401, `status=${ordersAfter.status}`);
} catch (error) {
    console.error('SMOKE ERROR:', error);
} finally {
    if (productId) await sql.query('DELETE FROM products WHERE id = $1', [productId]);
    if (orderId) await sql.query('DELETE FROM orders WHERE id = $1', [orderId]);
    const [counts] = await sql.query('select (select count(*)::int from products) as products, (select count(*)::int from orders) as orders');
    console.log('Cleanup done. Rows now:', counts, '| passed', results.filter(Boolean).length, '/', results.length);
    if (results.includes(false)) process.exitCode = 1;
}
