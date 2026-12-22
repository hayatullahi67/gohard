import React, { useEffect, useMemo, useState } from 'react';
import { Flame, SlidersHorizontal, Grid, List, Zap, ChevronDown } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { MOCK_PRODUCTS } from '@/data/products';
import type { Product } from '@/types';
import ProductCard from '@/components/product/ProductCard';
import Reveal from '@/components/ui/Reveal';

const SORT_OPTIONS = ['Newest First', 'Price: Low-High', 'Price: High-Low', 'Popularity'];

const Shop: React.FC = () => {
    const [activeCategory, setActiveCategory] = useState<string>('All');
    const [sortBy, setSortBy] = useState('Newest First');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                console.warn('Supabase fetch failed, using mocks:', error.message);
                setProducts(MOCK_PRODUCTS);
            } else {
                setProducts(data || []);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
            setProducts(MOCK_PRODUCTS);
        } finally {
            setLoading(false);
        }
    };

    const dynamicCategories = useMemo(() => {
        const categories = new Set(products.map((p) => p.category).filter(Boolean));
        return ['All', ...Array.from(categories).sort()];
    }, [products]);

    const categoryCount = (category: string) =>
        category === 'All' ? products.length : products.filter((p) => p.category === category).length;

    const filteredProducts = useMemo(() => {
        const result = products.filter((product) => {
            const categoryMatch = activeCategory === 'All' || product.category === activeCategory;
            return categoryMatch;
        });

        switch (sortBy) {
            case 'Price: Low-High':
                result.sort((a, b) => a.price - b.price);
                break;
            case 'Price: High-Low':
                result.sort((a, b) => b.price - a.price);
                break;
            case 'Newest First':
            case 'Popularity':
            default:
                // Already sorted by created_at desc in fetch
                break;
        }

        return result;
    }, [products, activeCategory, sortBy]);

    return (
        <div className="min-h-screen bg-bone text-ink">
            {/* Collection masthead */}
            <section className="border-b border-ink/10 pb-12 pt-32 md:pb-16 md:pt-44">
                <div className="mx-auto max-w-[1480px] px-5 md:px-10">
                    <div className="flex items-center gap-4">
                        <span className="font-mono text-[10px] tracking-[0.3em] text-gold-deep">01</span>
                        <span className="h-px w-8 bg-ink/25" />
                        <span className="eyebrow text-ink/55">Equipping the Bold &amp; The Relentless</span>
                    </div>

                    <div className="mt-6 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
                        <h1 className="font-display text-[clamp(3.6rem,10.5vw,9rem)] uppercase leading-[0.85] tracking-[0.005em] text-ink">
                            THE <span className="font-serif text-[0.92em] font-normal normal-case italic tracking-[-0.01em] text-gold-deep">Collection</span>
                        </h1>

                        <div className="flex max-w-xs items-start gap-4 border-l border-ink/20 pl-6 lg:mb-3">
                            <Flame className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" strokeWidth={1.75} />
                            <p className="eyebrow leading-[1.9] text-ink/60">
                                PASSION MEETS PURPOSE. HUSTLE TURNS INTO LEGACY.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <div className="mx-auto max-w-[1480px] px-5 py-10 md:px-10 md:py-14">
                <div className="flex flex-col gap-10 lg:flex-row lg:gap-14">
                    {/* Sidebar Filters */}
                    <aside className="hidden w-56 shrink-0 lg:block">
                        <div className="sticky top-28 space-y-10">
                            <div>
                                <h3 className="eyebrow flex items-center gap-2 text-clay">
                                    <SlidersHorizontal className="h-3.5 w-3.5" />
                                    <span>Filters</span>
                                </h3>
                                <div className="mt-5 space-y-0.5">
                                    {dynamicCategories.map((cat) => (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => setActiveCategory(cat)}
                                            className={`flex w-full items-center justify-between border-b border-ink/10 py-3 text-left font-sans text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors duration-300 ${
                                                activeCategory === cat
                                                    ? 'border-ink text-ink'
                                                    : 'text-ink/45 hover:text-ink'
                                            }`}
                                        >
                                            <span className="flex items-center gap-2.5">
                                                <span
                                                    className={`h-1.5 w-1.5 rounded-full transition-colors ${
                                                        activeCategory === cat ? 'bg-gold-deep' : 'bg-transparent'
                                                    }`}
                                                />
                                                {cat}
                                            </span>
                                            <span className="font-mono text-[9px] tracking-normal text-ink/35">
                                                {categoryCount(cat)}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-ink p-7 text-paper">
                                <Zap className="h-5 w-5 text-gold" strokeWidth={1.75} />
                                <p className="mt-5 font-serif text-xl italic leading-snug text-paper/85">
                                    “We wear our struggle like a badge, and our progress like a crown.”
                                </p>
                            </div>
                        </div>
                    </aside>

                    {/* Product area */}
                    <main className="min-w-0 flex-1">
                        {/* Mobile category chips */}
                        <div className="relative -mx-5 mb-5 lg:hidden">
                            <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-1">
                                {dynamicCategories.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setActiveCategory(cat)}
                                        className={`shrink-0 border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 ${
                                            activeCategory === cat
                                                ? 'border-ink bg-ink text-paper'
                                                : 'border-ink/15 text-ink/55'
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                            <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-bone to-transparent" />
                        </div>

                        {/* Toolbar */}
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-5">
                            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-clay">
                                Showing {filteredProducts.length} Results
                            </span>

                            <div className="flex items-center gap-4">
                                {/* Sort */}
                                <div className="relative">
                                    <select
                                        aria-label="Sort products"
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        className="appearance-none border border-ink/15 bg-transparent py-2.5 pl-3.5 pr-9 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/70 transition-colors focus:border-ink focus:outline-none"
                                    >
                                        {SORT_OPTIONS.map((opt) => (
                                            <option key={opt} value={opt}>
                                                {opt}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/45" />
                                </div>

                                {/* View mode */}
                                <div className="hidden items-center border border-ink/15 sm:flex">
                                    <button
                                        type="button"
                                        aria-label="Grid view"
                                        onClick={() => setViewMode('grid')}
                                        className={`flex h-10 w-10 items-center justify-center transition-colors ${
                                            viewMode === 'grid' ? 'bg-ink text-paper' : 'text-ink/45 hover:text-ink'
                                        }`}
                                    >
                                        <Grid className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        aria-label="List view"
                                        onClick={() => setViewMode('list')}
                                        className={`flex h-10 w-10 items-center justify-center transition-colors ${
                                            viewMode === 'list' ? 'bg-ink text-paper' : 'text-ink/45 hover:text-ink'
                                        }`}
                                    >
                                        <List className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Content */}
                        {loading ? (
                            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-3 lg:gap-x-8">
                                {Array.from({ length: 6 }).map((_, index) => (
                                    <div key={index} className="animate-pulse">
                                        <div className="skeleton aspect-[4/5] w-full" />
                                        <div className="skeleton mt-4 h-2.5 w-16" />
                                        <div className="skeleton mt-3 h-4 w-3/4" />
                                        <div className="skeleton mt-3 h-3 w-20" />
                                    </div>
                                ))}
                            </div>
                        ) : filteredProducts.length > 0 ? (
                            <div
                                className={
                                    viewMode === 'grid'
                                        ? 'mt-10 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-3 lg:gap-x-8'
                                        : 'mt-10 flex flex-col gap-8'
                                }
                            >
                                {filteredProducts.map((product, index) => (
                                    <Reveal key={product.id} delay={(index % 4) * 70}>
                                        <ProductCard product={product} view={viewMode} />
                                    </Reveal>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center space-y-5 py-32 text-center">
                                <Zap className="h-10 w-10 text-ink/15" strokeWidth={1.5} />
                                <h3 className="font-display text-3xl uppercase tracking-wide text-ink/70">
                                    No products found in this range
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveCategory('All');
                                        setSortBy('Newest First');
                                    }}
                                    className="link-line font-mono text-[10px] uppercase tracking-[0.26em] text-gold-deep"
                                >
                                    Reset All Filters
                                </button>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default Shop;
