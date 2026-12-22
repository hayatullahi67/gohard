import React, { useMemo, useState } from 'react';
import { ChevronRight, ShoppingCart } from 'lucide-react';
import {
    formatStatus,
    lineItemsOf,
    normalizeStatus,
    shortOrderId,
    statusPillClass,
    type OrderRecord,
} from '@/lib/orders';

interface OrdersPanelProps {
    orders: OrderRecord[];
    onSelect: (order: OrderRecord) => void;
}

const FILTERS = ['All', 'Pending', 'Shipped', 'Delivered', 'Cancelled'];

const OrdersPanel: React.FC<OrdersPanelProps> = ({ orders, onSelect }) => {
    const [filter, setFilter] = useState('All');

    const counts = useMemo(() => {
        const map: Record<string, number> = { All: orders.length };
        orders.forEach((order) => {
            const key = normalizeStatus(order.status);
            map[key] = (map[key] || 0) + 1;
        });
        return map;
    }, [orders]);

    const visible = useMemo(
        () => (filter === 'All' ? orders : orders.filter((order) => normalizeStatus(order.status) === filter.toLowerCase())),
        [orders, filter],
    );

    return (
        <div className="space-y-5 animate-fade-up">
            <div className="flex flex-col gap-5 border-b border-ink/10 pb-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex items-center gap-3">
                    <ShoppingCart className="h-4 w-4 text-gold-deep" strokeWidth={1.75} />
                    <h3 className="font-display text-xl uppercase tracking-wide text-ink">Fulfillment Queue</h3>
                </div>

                <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
                    {FILTERS.map((status) => {
                        const active = filter === status;
                        return (
                            <button
                                key={status}
                                type="button"
                                onClick={() => setFilter(status)}
                                className={`flex shrink-0 items-center gap-2 border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                                    active
                                        ? 'border-ink bg-ink text-paper'
                                        : 'border-ink/15 text-ink/55 hover:border-ink/40 hover:text-ink'
                                }`}
                            >
                                {status}
                                <span className={`text-[9px] ${active ? 'text-gold' : 'text-ink/35'}`}>
                                    {counts[status.toLowerCase()] || 0}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="border border-ink/10 bg-paper">
                {visible.length === 0 ? (
                    <div className="px-6 py-20 text-center font-mono text-[10px] uppercase tracking-[0.28em] text-clay">
                        Fulfillment Queue Empty.
                    </div>
                ) : (
                    visible.map((order) => {
                        const items = lineItemsOf(order);
                        const itemsLabel = Array.isArray(order.items) ? items.length : order.items ? '1' : '0';
                        return (
                            <button
                                key={order.id}
                                type="button"
                                onClick={() => onSelect(order)}
                                aria-label={`Open order ${order.id}`}
                                className="group flex w-full flex-col justify-between gap-4 border-b border-ink/8 px-5 py-5 text-left transition-colors last:border-0 hover:bg-bone/60 md:flex-row md:items-center md:px-6"
                            >
                                <div className="flex items-center gap-5">
                                    <div className="min-w-[78px] border border-ink/15 bg-bone px-3 py-2 text-center">
                                        <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-clay">ORDER</p>
                                        <p className="mt-0.5 font-display text-base leading-none tracking-wide text-ink">
                                            #GHR-{shortOrderId(order.id).substring(0, 4)}
                                        </p>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold uppercase tracking-[0.04em] text-ink">
                                            {order.customer_name || 'Unnamed customer'}
                                        </p>
                                        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-clay">
                                            {itemsLabel} Items • ₦{(order.total_amount || 0).toLocaleString()}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-8 md:justify-end">
                                    <div>
                                        <p className="mb-1 font-mono text-[8px] uppercase tracking-[0.2em] text-clay">Status</p>
                                        <span
                                            className={`inline-block border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] ${statusPillClass(
                                                order.status,
                                            )}`}
                                        >
                                            {formatStatus(order.status)}
                                        </span>
                                    </div>
                                    <div className="hidden sm:block">
                                        <p className="mb-1 font-mono text-[8px] uppercase tracking-[0.2em] text-clay">Date</p>
                                        <p className="text-xs font-medium text-ink">
                                            {order.created_at ? new Date(order.created_at).toLocaleDateString() : '—'}
                                        </p>
                                    </div>
                                    <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.2em] text-clay transition-colors group-hover:text-ink">
                                        View
                                        <ChevronRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                                    </span>
                                </div>
                            </button>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default OrdersPanel;
