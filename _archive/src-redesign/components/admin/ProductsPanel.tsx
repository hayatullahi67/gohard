import React, { useMemo, useState } from 'react';
import { Edit2, Package, Search, Trash2 } from 'lucide-react';
import type { Product } from '@/types';

interface ProductsPanelProps {
    products: Product[];
    onEdit: (product: Product) => void;
    onDelete: (id: string | number) => void;
}

const ProductsPanel: React.FC<ProductsPanelProps> = ({ products, onEdit, onDelete }) => {
    const [query, setQuery] = useState('');

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return products;
        return products.filter(
            (product) =>
                product.name?.toLowerCase().includes(q) || product.category?.toLowerCase().includes(q),
        );
    }, [products, query]);

    return (
        <div className="animate-fade-up border border-ink/10 bg-paper">
            <div className="flex flex-col gap-4 border-b border-ink/10 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <Package className="h-4 w-4 text-gold-deep" strokeWidth={1.75} />
                    <h3 className="font-display text-xl uppercase tracking-wide text-ink">Inventory Management</h3>
                    <span className="font-mono text-[10px] tracking-[0.16em] text-clay">({products.length})</span>
                </div>

                <div className="relative w-full sm:w-64">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search products..."
                        aria-label="Search products"
                        className="w-full border border-ink/15 bg-paper py-2.5 pl-3.5 pr-9 text-xs text-ink placeholder:text-ink/35 focus:border-ink focus:outline-none"
                    />
                    <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/35" />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                    <thead>
                        <tr className="border-b border-ink/10 bg-bone/60">
                            <th className="px-6 py-4 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-clay">Item Details</th>
                            <th className="px-6 py-4 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-clay">Category</th>
                            <th className="px-6 py-4 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-clay">Price</th>
                            <th className="px-6 py-4 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-clay">Stock</th>
                            <th className="px-6 py-4 text-right font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-clay">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-ink/8">
                        {visible.map((product) => {
                            const stock = product.stock_quantity ?? 0;
                            return (
                                <tr key={product.id} className="group transition-colors hover:bg-bone/50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="h-14 w-12 shrink-0 overflow-hidden border border-ink/10 bg-bone-deep">
                                                <img
                                                    src={product.image_url || product.image}
                                                    alt={product.name}
                                                    className="product-blend h-full w-full object-contain p-0.5"
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-semibold uppercase tracking-[0.06em] text-ink">
                                                    {product.name}
                                                </p>
                                                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-clay">
                                                    SKU-GHR-{product.id}00
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="border border-ink/15 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ink/60">
                                            {product.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div>
                                            {product.compare_at_price && product.compare_at_price > product.price && (
                                                <p className="text-[11px] text-ink/35 line-through">
                                                    ₦{product.compare_at_price.toLocaleString()}
                                                </p>
                                            )}
                                            <p className="text-sm font-semibold text-ink">₦{product.price.toLocaleString()}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={`h-1.5 w-1.5 rounded-full ${
                                                    stock > 0 ? 'bg-emerald-500' : 'bg-danger'
                                                }`}
                                            />
                                            <span
                                                className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                                                    stock > 0 ? 'text-ink/70' : 'text-danger'
                                                }`}
                                            >
                                                {stock > 0 ? `${stock} In Stock` : 'Out of Stock'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => onEdit(product)}
                                                aria-label={`Edit ${product.name}`}
                                                className="flex h-9 w-9 items-center justify-center border border-ink/15 text-ink/50 transition-colors hover:border-ink hover:text-ink"
                                            >
                                                <Edit2 className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDelete(product.id)}
                                                aria-label={`Delete ${product.name}`}
                                                className="flex h-9 w-9 items-center justify-center border border-ink/15 text-ink/50 transition-colors hover:border-danger hover:text-danger"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}

                        {visible.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-6 py-16 text-center font-mono text-[10px] uppercase tracking-[0.24em] text-clay">
                                    {products.length === 0 ? 'No drops released yet.' : 'No products match your search.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ProductsPanel;
