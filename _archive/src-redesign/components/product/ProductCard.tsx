import React from 'react';
import { Plus, ShoppingBag } from 'lucide-react';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
    product: Product;
    view?: 'grid' | 'list';
}

const ProductCard: React.FC<ProductCardProps> = ({ product, view = 'grid' }) => {
    const { addToCart } = useCart();
    const isOutOfStock = product.stock_quantity !== undefined && product.stock_quantity <= 0;
    const hasDiscount = !!(product.compare_at_price && product.compare_at_price > product.price);
    const discountPercent = hasDiscount
        ? Math.round(((product.compare_at_price! - product.price) / product.compare_at_price!) * 100)
        : 0;
    const activeTag = product.tag || (hasDiscount ? `-${discountPercent}% OFF` : undefined);
    const imageSrc = product.image_url || product.image;

    if (view === 'list') {
        return (
            <article className="group grid grid-cols-[120px_1fr] gap-5 border-b border-ink/10 pb-8 sm:grid-cols-[220px_1fr] sm:gap-8">
                <div className="relative aspect-[4/5] overflow-hidden bg-bone-deep">
                    <img
                        src={imageSrc}
                        alt={product.name}
                        loading="lazy"
                        className={`product-blend h-full w-full object-contain p-1 transition-transform duration-[1200ms] ease-luxe group-hover:scale-[1.05] ${
                            isOutOfStock ? 'opacity-40 grayscale' : ''
                        }`}
                    />
                    {activeTag && (
                        <span className="absolute left-2.5 top-2.5 bg-ink px-2 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-paper">
                            {activeTag}
                        </span>
                    )}
                </div>

                <div className="flex flex-col justify-between py-1">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="border border-ink/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-clay">
                                {product.category}
                            </span>
                            {product.stock_quantity !== undefined && (
                                <span
                                    className={`font-mono text-[9px] uppercase tracking-[0.2em] ${
                                        isOutOfStock ? 'text-danger' : 'text-clay'
                                    }`}
                                >
                                    {product.stock_quantity > 0 ? `${product.stock_quantity} IN STOCK` : 'OUT OF STOCK'}
                                </span>
                            )}
                        </div>
                        <h3 className="mt-3 font-display text-2xl uppercase leading-none tracking-wide text-ink sm:text-4xl">
                            {product.name}
                        </h3>
                        {product.description && (
                            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink/55">{product.description}</p>
                        )}
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-4">
                        <p className="flex items-baseline gap-3">
                            {hasDiscount && (
                                <span className="font-sans text-sm text-ink/35 line-through">
                                    ₦{product.compare_at_price?.toLocaleString()}
                                </span>
                            )}
                            <span className="font-display text-2xl tracking-wide text-ink">₦{product.price.toLocaleString()}</span>
                        </p>
                        <button
                            type="button"
                            disabled={isOutOfStock}
                            onClick={() => addToCart(product, 1)}
                            className="inline-flex items-center gap-2 bg-ink px-5 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-paper transition-colors duration-300 hover:bg-gold hover:text-ink disabled:opacity-40"
                        >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            {isOutOfStock ? 'Unavailable' : 'Quick Add'}
                        </button>
                    </div>
                </div>
            </article>
        );
    }

    return (
        <article className="group">
            <div className="relative aspect-[4/5] overflow-hidden bg-bone-deep">
                <img
                    src={imageSrc}
                    alt={product.name}
                    loading="lazy"
                    className={`product-blend h-full w-full object-contain p-1 transition-transform duration-[1200ms] ease-luxe group-hover:scale-[1.06] ${
                        isOutOfStock ? 'opacity-40 grayscale' : ''
                    }`}
                />

                {activeTag && (
                    <span className="absolute left-3 top-3 z-10 bg-ink px-2.5 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-paper">
                        {activeTag}
                    </span>
                )}

                {isOutOfStock && (
                    <div className="absolute inset-0 flex items-center justify-center bg-bone/30">
                        <span className="border border-ink/20 bg-paper px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.32em] text-ink">
                            Sold Out
                        </span>
                    </div>
                )}

                {/* Desktop quick add slides up on hover */}
                <div className="absolute inset-x-3 bottom-3 hidden translate-y-4 opacity-0 transition-all duration-500 ease-luxe group-hover:translate-y-0 group-hover:opacity-100 md:block">
                    <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() => addToCart(product, 1)}
                        className="flex w-full items-center justify-center gap-2 bg-ink/95 py-4 font-mono text-[10px] uppercase tracking-[0.26em] text-paper backdrop-blur transition-colors duration-300 hover:bg-gold hover:text-ink disabled:opacity-50"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        {isOutOfStock ? 'Unavailable' : 'Quick Add'}
                    </button>
                </div>
            </div>

            <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-clay">{product.category}</span>
                        {product.stock_quantity !== undefined && (
                            <>
                                <span className="h-1 w-1 rounded-full bg-ink/20" />
                                <span
                                    className={`font-mono text-[9px] uppercase tracking-[0.2em] ${
                                        isOutOfStock ? 'text-danger' : 'text-clay'
                                    }`}
                                >
                                    {product.stock_quantity > 0 ? `${product.stock_quantity} IN STOCK` : 'OUT OF STOCK'}
                                </span>
                            </>
                        )}
                    </div>

                    <h3 className="mt-1.5 font-display text-xl uppercase leading-none tracking-wide text-ink transition-colors duration-300 group-hover:text-gold-deep">
                        {product.name}
                    </h3>

                    <p className="mt-2.5 flex items-baseline gap-2.5">
                        {hasDiscount && (
                            <span className="font-sans text-xs text-ink/35 line-through">
                                ₦{product.compare_at_price?.toLocaleString()}
                            </span>
                        )}
                        <span className="font-sans text-sm font-semibold tracking-tight text-ink">
                            ₦{product.price.toLocaleString()}
                        </span>
                    </p>
                </div>

                {/* Mobile add button */}
                <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => addToCart(product, 1)}
                    aria-label={`Add ${product.name} to bag`}
                    className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center border border-ink/20 text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-paper disabled:opacity-40 md:hidden"
                >
                    <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
                </button>
            </div>
        </article>
    );
};

export default ProductCard;
