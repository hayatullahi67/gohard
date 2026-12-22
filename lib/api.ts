import { Product } from '../types';

/**
 * Browser-side API client.
 * All catalogue/order/storage access goes through /api (Vercel Functions in production,
 * Vite dev middleware locally) — no database credentials ever reach the browser.
 */

async function parse<T>(res: Response): Promise<T> {
    const text = await res.text();
    let data: any = null;
    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        data = text;
    }
    if (!res.ok) {
        const message = (data && (data.error || data.message)) || `Request failed (${res.status})`;
        const error: any = new Error(message);
        error.code = res.status;
        error.status = res.status;
        throw error;
    }
    return data as T;
}

/* ---------------- Products ---------------- */

export async function listProducts(): Promise<Product[]> {
    return parse<Product[]>(await fetch('/api/products'));
}

export async function getProduct(id: string): Promise<Product> {
    return parse<Product>(await fetch(`/api/products?id=${encodeURIComponent(id)}`));
}

export async function createProduct(input: Record<string, unknown>): Promise<Product> {
    return parse<Product>(
        await fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input),
        }),
    );
}

export async function updateProduct(id: string, patch: Record<string, unknown>): Promise<Product> {
    return parse<Product>(
        await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patch),
        }),
    );
}

export async function deleteProduct(id: string): Promise<void> {
    await parse<{ deleted: boolean }>(
        await fetch(`/api/products?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
    );
}

/* ---------------- Orders ---------------- */

export async function listOrders(): Promise<any[]> {
    return parse<any[]>(await fetch('/api/orders'));
}

export async function createOrder(input: Record<string, unknown>): Promise<any> {
    return parse<any>(
        await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input),
        }),
    );
}

export async function updateOrderStatus(id: string, status: string): Promise<any> {
    return parse<any>(
        await fetch(`/api/orders?id=${encodeURIComponent(id)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
        }),
    );
}

/* ---------------- Admin auth (HttpOnly session cookie) ---------------- */

export async function adminLogin(username: string, password: string): Promise<{ ok: boolean; username: string }> {
    return parse<{ ok: boolean; username: string }>(
        await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        }),
    );
}

export async function adminLogout(): Promise<void> {
    await parse<{ ok: boolean }>(await fetch('/api/auth/logout', { method: 'POST' }));
}

export async function getAdminSession(): Promise<{ authenticated: boolean; username: string | null }> {
    return parse<{ authenticated: boolean; username: string | null }>(await fetch('/api/auth/me'));
}

/* ---------------- Storage (Neon Object Storage via /api/upload) ---------------- */

export async function uploadProductImage(file: File): Promise<{ key: string; url: string }> {
    return parse<{ key: string; url: string }>(
        await fetch('/api/upload', {
            method: 'POST',
            headers: {
                'Content-Type': file.type || 'application/octet-stream',
                'x-file-name': encodeURIComponent(file.name || 'upload'),
            },
            body: file,
        }),
    );
}
