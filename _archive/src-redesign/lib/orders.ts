import { ORDER_STATUS_OPTIONS } from '@/config/site';

export type OrderStatus = 'pending' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderRecord {
    id: string;
    created_at?: string;
    customer_name?: string;
    email?: string;
    phone?: string;
    whatsapp?: string;
    address?: string;
    state?: string;
    total_amount?: number;
    status?: string;
    items?: Array<{
        id?: string;
        name?: string;
        price?: number;
        quantity?: number;
        image?: string;
        image_url?: string;
    }> | unknown;
    payment_reference?: string;
}

export const normalizeStatus = (status?: string): string => {
    const normalized = (status || 'pending').toLowerCase();
    return normalized === 'canceled' ? 'cancelled' : normalized;
};

export const formatStatus = (status?: string): string => {
    const normalized = normalizeStatus(status);
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

export const STATUS_OPTIONS = ORDER_STATUS_OPTIONS;

export const STATUS_STYLES: Record<string, string> = {
    pending: 'bg-amber-500/10 text-amber-700 border-amber-500/25',
    shipped: 'bg-sky-500/10 text-sky-700 border-sky-500/25',
    delivered: 'bg-emerald-600/10 text-emerald-700 border-emerald-600/25',
    cancelled: 'bg-red-500/10 text-red-700 border-red-500/25',
};

export const statusPillClass = (status?: string) =>
    STATUS_STYLES[normalizeStatus(status)] ?? STATUS_STYLES.pending;

export const shortOrderId = (id?: string) => (id || '').substring(0, 8).toUpperCase();

export const lineItemsOf = (order: OrderRecord) =>
    Array.isArray(order.items) ? (order.items as Array<Record<string, unknown>>) : [];
