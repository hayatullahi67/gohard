import React from 'react';
import { ArrowUpRight, TrendingUp } from 'lucide-react';
import type { Product } from '@/types';
import type { OrderRecord } from '@/lib/orders';
import type { AdminTab } from './types';

interface OverviewPanelProps {
    orders: OrderRecord[];
    products: Product[];
    onNavigate: (tab: AdminTab) => void;
}

const OverviewPanel: React.FC<OverviewPanelProps> = ({ orders, products, onNavigate }) => {
    const totalRevenue = orders.reduce((acc, order) => acc + (order.total_amount || 0), 0);
    const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

    const stats = [
        { label: 'Revenue', value: `₦${totalRevenue.toLocaleString()}`, featured: true },
        { label: 'Avg Order', value: `₦${avgOrderValue.toLocaleString()}`, featured: false },
        { label: 'Live Inventory', value: products.length.toString(), featured: false },
        { label: 'Total Sales', value: orders.length.toString(), featured: false },
    ];

    return (
        <div className="space-y-6 animate-fade-up">
            {/* Stat cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className={`flex flex-col justify-between gap-8 border p-6 ${
                            stat.featured ? 'border-ink bg-ink text-paper' : 'border-ink/10 bg-paper text-ink'
                        }`}
                    >
                        <div className="flex items-start justify-between">
                            <p className={`eyebrow ${stat.featured ? 'text-gold' : 'text-clay'}`}>{stat.label}</p>
                            <ArrowUpRight className={`h-3.5 w-3.5 ${stat.featured ? 'text-gold' : 'text-ink/30'}`} />
                        </div>
                        <div>
                            <p
                                className={`font-display text-[clamp(2.2rem,3.5vw,3.1rem)] leading-none tracking-[0.01em] ${
                                    stat.featured ? 'text-gold' : 'text-ink'
                                }`}
                            >
                                {stat.value}
                            </p>
                            <p className={`mt-3 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] ${stat.featured ? 'text-paper/45' : 'text-clay'}`}>
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                                real-time
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {/* Recent Sales Activity */}
                <section className="border border-ink/10 bg-paper">
                    <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
                        <h3 className="font-display text-xl uppercase tracking-wide text-ink">Recent Sales Activity</h3>
                        <button
                            type="button"
                            onClick={() => onNavigate('Orders')}
                            className="link-line font-mono text-[10px] uppercase tracking-[0.22em] text-ink/50 transition-colors hover:text-ink"
                        >
                            View All
                        </button>
                    </div>

                    <div className="px-6 py-2">
                        {orders.length === 0 ? (
                            <p className="py-12 text-center font-mono text-[10px] uppercase tracking-[0.24em] text-clay">
                                No sales activity yet.
                            </p>
                        ) : (
                            orders.slice(0, 5).map((order) => (
                                <div
                                    key={order.id}
                                    className="flex items-center justify-between gap-4 border-b border-ink/8 py-4 last:border-0"
                                >
                                    <div className="flex min-w-0 items-center gap-3.5">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bone text-[11px] font-semibold text-ink/70">
                                            {(order.customer_name || '??').substring(0, 2).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold tracking-tight text-ink">
                                                {order.customer_name || 'Unnamed customer'}
                                            </p>
                                            <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-clay">
                                                Order #GHR-{(order.id || '').substring(0, 4)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <p className="text-sm font-semibold text-ink">₦{(order.total_amount || 0).toLocaleString()}</p>
                                        <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-clay">
                                            {order.created_at ? new Date(order.created_at).toLocaleDateString() : '—'}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                {/* Top Selling Drops */}
                <section className="border border-ink/10 bg-paper">
                    <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
                        <h3 className="font-display text-xl uppercase tracking-wide text-ink">Top Selling Drops</h3>
                        <span className="flex h-8 w-8 items-center justify-center border border-ink/10 text-ink/40">
                            <TrendingUp className="h-3.5 w-3.5" />
                        </span>
                    </div>

                    <div className="space-y-3 p-6">
                        {products.length === 0 ? (
                            <p className="py-8 text-center font-mono text-[10px] uppercase tracking-[0.24em] text-clay">
                                No drops released yet.
                            </p>
                        ) : (
                            products.slice(0, 4).map((product) => {
                                const stock = product.stock_quantity ?? 0;
                                const width = Math.max(8, Math.min(100, stock));
                                return (
                                    <div
                                        key={product.id}
                                        className="flex items-center gap-4 border border-ink/10 bg-bone/60 p-3 transition-colors duration-300 hover:border-ink/30"
                                    >
                                        <div className="h-12 w-12 shrink-0 overflow-hidden bg-bone-deep">
                                            <img
                                                src={product.image_url || product.image}
                                                alt=""
                                                className="product-blend h-full w-full object-contain p-0.5"
                                            />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-semibold uppercase tracking-[0.08em] text-ink">
                                                {product.name}
                                            </p>
                                            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-ink/10">
                                                <div className="h-full bg-gold-deep" style={{ width: `${width}%` }} />
                                            </div>
                                        </div>
                                        <span className="shrink-0 bg-ink px-2 py-1 font-mono text-[8px] uppercase tracking-[0.2em] text-gold">
                                            Live
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default OverviewPanel;
