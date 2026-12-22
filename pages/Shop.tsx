import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listProducts } from '../lib/api';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import WhatsAppButton from '../components/WhatsAppButton';
import ArchiveFooter from '../components/ArchiveFooter';
import logo from '../assets/logo.png';

const WHATSAPP_NUMBER = '2348069372600';
const TIKTOK_URL = 'https://www.tiktok.com/@gohardrepublic';
const SNAPCHAT_URL = 'https://snapchat.com/t/oKbuEh5Y';

type SortKey = 'FEATURED' | 'PRICE_ASC' | 'PRICE_DESC' | 'STOCK_ASC';

const naira = (value: number) => `₦${value.toLocaleString('en-US')}`;
const productImage = (product: Product) => product.image_url || product.image || '';
const stockOf = (product: Product) => product.stock_quantity ?? 0;
const pad = (value: number) => String(value).padStart(2, '0');

const Shop: React.FC = () => {
    const { cart, addToCart, removeFromCart, updateQuantity, totalPrice, totalItems, setIsCartOpen } = useCart();

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [sort, setSort] = useState<SortKey>('FEATURED');
    const [viewMode, setViewMode] = useState<'GRID' | 'LIST'>('GRID');
    const [inStockOnly, setInStockOnly] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [bagOpen, setBagOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [quickView, setQuickView] = useState<Product | null>(null);
    const [toast, setToast] = useState<string | null>(null);
    const toastTimer = useRef<number | undefined>(undefined);
    const searchInputRef = useRef<HTMLInputElement | null>(null);

    /* ---------- Data: live products from Neon (via /api/products) ---------- */
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await listProducts();
                // Live catalogue only — no mocks or hardcoded products.
                setProducts(data);
            } catch (error) {
                console.error('Products fetch failed:', error);
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    /* ---------- Overlay scroll-lock + Escape ---------- */
    useEffect(() => {
        const isLocked = mobileOpen || bagOpen || searchOpen || !!quickView;
        document.body.style.overflow = isLocked ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileOpen, bagOpen, searchOpen, quickView]);

    useEffect(() => {
        if (searchOpen) {
            const timer = window.setTimeout(() => searchInputRef.current?.focus(), 80);
            return () => window.clearTimeout(timer);
        }
    }, [searchOpen]);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setQuickView(null);
                setBagOpen(false);
                setSearchOpen(false);
                setMobileOpen(false);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const showToast = useCallback((message: string) => {
        setToast(message);
        window.clearTimeout(toastTimer.current);
        toastTimer.current = window.setTimeout(() => setToast(null), 2400);
    }, []);

    /* ---------- Cart ---------- */
    const addToBag = useCallback(
        (product: Product) => {
            if (stockOf(product) <= 0) return;
            addToCart(product, 1);
            setIsCartOpen(false);
            showToast(`${product.name} added`);
        },
        [addToCart, setIsCartOpen, showToast],
    );

    const goToCheckout = () => {
        setBagOpen(false);
        setIsCartOpen(true);
    };

    /* ---------- Derived lists ---------- */
    const categories = useMemo(() => {
        const counts = new Map<string, number>();
        products.forEach((product) => {
            const key = (product.category || 'Other').toString();
            counts.set(key, (counts.get(key) || 0) + 1);
        });
        const sorted = Array.from(counts.entries()).sort(([a], [b]) => a.localeCompare(b));
        return [{ name: 'All', count: products.length }, ...sorted.map(([name, count]) => ({ name, count }))];
    }, [products]);

    const filteredProducts = useMemo(() => {
        let items =
            filter === 'All'
                ? [...products]
                : products.filter((product) => (product.category || '').toLowerCase() === filter.toLowerCase());

        if (inStockOnly) items = items.filter((product) => stockOf(product) > 0);

        switch (sort) {
            case 'PRICE_ASC':
                items.sort((a, b) => a.price - b.price);
                break;
            case 'PRICE_DESC':
                items.sort((a, b) => b.price - a.price);
                break;
            case 'STOCK_ASC':
                items.sort((a, b) => stockOf(a) - stockOf(b));
                break;
            case 'FEATURED':
            default:
                break;
        }
        return items;
    }, [products, filter, inStockOnly, sort]);

    const searchResults = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return products;
        return products.filter(
            (product) =>
                (product.name || '').toLowerCase().includes(q) ||
                (product.category || '').toLowerCase().includes(q) ||
                String(product.id).toLowerCase().includes(q),
        );
    }, [products, searchQuery]);

    const resultLabel = `Showing ${filteredProducts.length} Result${filteredProducts.length === 1 ? '' : 's'}`;

    return (
        <div className="bg-carbon text-optic font-body antialiased overflow-x-hidden min-h-screen flex flex-col">
            {/* ==================== 1. HEADER ==================== */}
            <header className="fixed top-0 inset-x-0 z-40 bg-carbon/85 backdrop-blur-xl border-b border-graphite">
                <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-3 text-optic shrink-0" aria-label="GOHARDREPUBLIC Home">
                        <img src={logo} alt="GOHARDREPUBLIC" className="h-8 w-auto invert" />
                        <span className="hidden sm:block font-display font-bold text-sm tracking-[0.18em] uppercase">
                            REPUBLIC
                        </span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-8 font-mono text-[10px] tracking-[0.2em] uppercase text-ash">
                        <Link to="/" className="hover:text-optic transition-colors">
                            Home
                        </Link>
                        <Link to="/shop" className="text-optic border-b border-optic pb-0.5">
                            Shop
                        </Link>
                        <Link to="/about" className="hover:text-optic transition-colors">
                            About
                        </Link>
                    </nav>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                setSearchOpen(true);
                                setSearchQuery('');
                            }}
                            aria-label="Search collection"
                            className="p-2 text-ash hover:text-optic transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
                                <circle cx="11" cy="11" r="7" />
                                <path d="M20 20l-4-4" />
                            </svg>
                        </button>

                        <button
                            type="button"
                            onClick={() => setBagOpen(true)}
                            className="inline-flex items-center gap-2 border border-graphite hover:border-optic px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.16em] uppercase text-optic transition-colors"
                        >
                            <span>Bag</span>
                            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-optic text-carbon text-[9px] font-medium">
                                {totalItems}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open menu"
                            className="md:hidden p-2 text-optic hover:text-ash transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
                                <path d="M4 7h16M4 17h16" />
                            </svg>
                        </button>
                    </div>
                </div>
            </header>

            {/* Mobile Navigation Drawer */}
            <div className={`fixed inset-0 z-50 ${mobileOpen ? '' : 'hidden'}`}>
                <button
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMobileOpen(false)}
                    className="absolute inset-0 bg-black/75 backdrop-blur-sm"
                />
                <aside className="absolute top-0 right-0 h-full w-[80vw] max-w-xs bg-carbon border-l border-graphite p-6 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between pb-5 border-b border-graphite">
                            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-ash">Menu</span>
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                className="font-mono text-[10px] tracking-[0.16em] uppercase text-optic hover:text-ash"
                            >
                                Close [×]
                            </button>
                        </div>
                        <nav className="mt-8 flex flex-col divide-y divide-graphite font-display font-medium uppercase text-xl tracking-tight">
                            <Link to="/" onClick={() => setMobileOpen(false)} className="py-4 text-ash hover:text-optic transition-colors">
                                Home
                            </Link>
                            <Link to="/shop" onClick={() => setMobileOpen(false)} className="py-4 text-optic">
                                Shop
                            </Link>
                            <Link to="/about" onClick={() => setMobileOpen(false)} className="py-4 text-ash hover:text-optic transition-colors">
                                About
                            </Link>
                        </nav>
                    </div>
                    <div className="pt-6 border-t border-graphite">
                        <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-ash mb-3">GOHARDREPUBLIC</p>
                        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-titanium">
                            <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="hover:text-optic">
                                WhatsApp
                            </a>
                            <span className="text-ash">/</span>
                            <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" className="hover:text-optic">
                                TikTok
                            </a>
                            <span className="text-ash">/</span>
                            <a href={SNAPCHAT_URL} target="_blank" rel="noopener noreferrer" className="hover:text-optic">
                                Snapchat
                            </a>
                        </div>
                    </div>
                </aside>
            </div>

            {/* ==================== 2. STANDALONE SHOP BANNER ==================== */}
            <main id="collection" className="flex-1 pt-16">
                <section className="relative w-full border-b border-graphite bg-carbon overflow-hidden">
                    <div className="absolute inset-0 film-grain" />
                    <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 py-9 sm:py-16 flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-8">
                        <div>
                            <div className="inline-flex items-center gap-2.5 border border-graphite bg-charcoal/80 px-3 py-1 rounded-full font-mono text-[9px] tracking-[0.22em] uppercase text-titanium mb-4">
                                <span className="w-1.5 h-1.5 rounded-full bg-optic" />
                                <span>GOHARDREPUBLIC // THE COLLECTION</span>
                            </div>
                            <h1 className="font-syne font-extrabold uppercase text-[clamp(1.9rem,7.6vw,4.8rem)] leading-[0.88] tracking-[-0.04em] text-optic">
                                The Collection
                            </h1>
                            <p className="mt-3 font-mono text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-ash">
                                Equipping the bold &amp; the relentless
                            </p>
                        </div>

                        <div className="lg:max-w-xs border-l border-graphite pl-5 font-mono text-[10px] tracking-[0.16em] uppercase text-titanium leading-relaxed">
                            <p>Passion meets purpose.</p>
                            <p className="text-ash mt-1">Hustle turns into legacy.</p>
                        </div>
                    </div>
                </section>

                {/* ==================== 3. MAIN SHOP GRID (SIDEBAR + PRODUCTS) ==================== */}
                <section className="w-full grid grid-cols-1 lg:grid-cols-12 min-h-[70vh]">
                    {/* Sticky Left Filter Sidebar */}
                    <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-graphite bg-charcoal/40 p-5 sm:p-8 flex flex-col justify-between gap-8">
                        <div className="lg:sticky lg:top-24">
                            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase text-ash mb-5">
                                <span>Filters</span>
                                <span className="text-titanium">
                                    {filteredProducts.length} Item{filteredProducts.length === 1 ? '' : 's'}
                                </span>
                            </div>

                            {/* Mobile: horizontal scroll chips */}
                            <div className="no-scrollbar -mx-5 sm:-mx-8 flex gap-2 overflow-x-auto px-5 sm:px-8 pb-1 lg:hidden">
                                {categories.map((category) => {
                                    const active = filter.toLowerCase() === category.name.toLowerCase();
                                    return (
                                        <button
                                            key={category.name}
                                            type="button"
                                            onClick={() => setFilter(category.name)}
                                            className={`shrink-0 inline-flex items-center gap-2 border px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors ${
                                                active
                                                    ? 'bg-optic text-carbon border-optic font-medium'
                                                    : 'border-graphite text-ash hover:text-optic hover:border-optic'
                                            }`}
                                        >
                                            <span>{category.name}</span>
                                            <span className={`text-[9px] ${active ? 'opacity-70' : 'opacity-50'}`}>
                                                {pad(category.count)}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Desktop: vertical filter list */}
                            <div className="hidden lg:flex flex-col divide-y divide-graphite border-y border-graphite font-mono text-[11px] tracking-[0.16em] uppercase">
                                {categories.map((category) => {
                                    const active = filter.toLowerCase() === category.name.toLowerCase();
                                    return (
                                        <button
                                            key={category.name}
                                            type="button"
                                            onClick={() => setFilter(category.name)}
                                            className={`py-3.5 px-3 flex items-center justify-between transition-colors ${
                                                active
                                                    ? 'bg-optic text-carbon font-medium'
                                                    : 'text-ash hover:text-optic'
                                            }`}
                                        >
                                            <span>{category.name}</span>
                                            <span className={`text-[10px] ${active ? 'opacity-70' : 'opacity-60'}`}>
                                                {pad(category.count)}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <label className="mt-6 flex items-center justify-between cursor-pointer font-mono text-[10px] tracking-[0.16em] uppercase text-ash hover:text-optic transition-colors">
                                <span>In Stock Only</span>
                                <input
                                    type="checkbox"
                                    checked={inStockOnly}
                                    onChange={(event) => setInStockOnly(event.target.checked)}
                                    className="accent-[#FAFAFA] w-3.5 h-3.5 bg-carbon border border-graphite cursor-pointer"
                                />
                            </label>

                            {/* Manifesto pull quote card */}
                            <div className="hidden lg:block mt-10 border border-graphite bg-carbon/80 p-5">
                                <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-ash mb-3">Archive Note</p>
                                <p className="font-display text-sm uppercase tracking-tight leading-relaxed text-titanium">
                                    “We wear our struggle like a badge, and our progress like a crown.”
                                </p>
                            </div>
                        </div>
                    </aside>

                    {/* Right: Toolbar + Results */}
                    <div className="lg:col-span-9 flex flex-col min-w-0">
                        <div className="px-4 sm:px-8 py-3.5 sm:py-4 border-b border-graphite flex flex-wrap items-center justify-between gap-3 sm:gap-4 bg-carbon">
                            <div className="flex items-center gap-3 sm:gap-4">
                                <div className="inline-flex border border-graphite">
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('GRID')}
                                        className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                                            viewMode === 'GRID' ? 'bg-optic text-carbon' : 'text-ash hover:text-optic'
                                        }`}
                                    >
                                        Grid
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('LIST')}
                                        className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                                            viewMode === 'LIST' ? 'bg-optic text-carbon' : 'text-ash hover:text-optic'
                                        }`}
                                    >
                                        List
                                    </button>
                                </div>
                                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-ash">{resultLabel}</span>
                            </div>

                            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] uppercase">
                                <span className="text-ash hidden sm:inline">Sort:</span>
                                <select
                                    aria-label="Sort products"
                                    value={sort}
                                    onChange={(event) => setSort(event.target.value as SortKey)}
                                    className="bg-charcoal border border-graphite px-3 py-1.5 text-optic focus:outline-none focus:border-optic cursor-pointer"
                                >
                                    <option value="FEATURED">Featured</option>
                                    <option value="PRICE_ASC">Price: Low → High</option>
                                    <option value="PRICE_DESC">Price: High → Low</option>
                                    <option value="STOCK_ASC">Low Stock First</option>
                                </select>
                            </div>
                        </div>

                        {/* Results */}
                        {loading ? (
                            <div className="w-full grid grid-cols-2 xl:grid-cols-3 bg-graphite gap-[1px] flex-1">
                                {Array.from({ length: 6 }).map((_, index) => (
                                    <div key={index} className="bg-charcoal animate-pulse">
                                        <div className="aspect-[4/5] w-full bg-carbon" />
                                        <div className="p-3 sm:p-5 space-y-3">
                                            <div className="h-2 w-20 bg-graphite" />
                                            <div className="h-3 w-3/4 bg-graphite" />
                                            <div className="h-[2px] w-full bg-graphite" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : filteredProducts.length === 0 ? (
                            <div className="w-full bg-carbon p-10 sm:p-16 text-center flex-1 flex flex-col items-center justify-center gap-5">
                                <p className="font-mono text-xs uppercase tracking-[0.18em] text-ash">
                                    No garments match the current filter.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFilter('All');
                                        setInStockOnly(false);
                                        setSort('FEATURED');
                                    }}
                                    className="font-mono text-[10px] tracking-[0.2em] uppercase text-optic underline underline-offset-4 hover:text-titanium"
                                >
                                    Reset All Filters
                                </button>
                            </div>
                        ) : viewMode === 'LIST' ? (
                            <div className="w-full flex flex-col divide-y divide-graphite bg-carbon flex-1">
                                {filteredProducts.map((product) => {
                                    const stock = stockOf(product);
                                    const soldOut = stock <= 0;
                                    const hasDiscount = !!(
                                        product.compare_at_price && product.compare_at_price > product.price
                                    );
                                    return (
                                        <article
                                            key={product.id}
                                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-6 bg-charcoal/50 hover:bg-charcoal transition-colors"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => setQuickView(product)}
                                                className="flex items-center gap-3 sm:gap-5 text-left min-w-0"
                                            >
                                                <span className="relative w-16 h-20 sm:w-20 sm:h-24 photo-paper border border-graphite overflow-hidden shrink-0">
                                                    <img
                                                        src={productImage(product)}
                                                        alt={product.name}
                                                        className={`w-full h-full object-contain photo-blend grayscale contrast-115 ${
                                                            soldOut ? 'opacity-40' : ''
                                                        }`}
                                                    />
                                                    {soldOut && (
                                                        <span className="absolute inset-0 flex items-center justify-center bg-carbon/60 font-mono text-[8px] tracking-[0.16em] uppercase text-optic">
                                                            Out
                                                        </span>
                                                    )}
                                                </span>
                                                <span className="min-w-0">
                                                    <span className="flex flex-wrap items-center gap-2 font-mono text-[9px] tracking-[0.16em] uppercase text-ash mb-1">
                                                        <span>{product.category}</span>
                                                        <span>•</span>
                                                        <span className={soldOut ? 'text-ash' : 'text-titanium'}>
                                                            {soldOut ? 'Sold Out' : `${stock} In Stock`}
                                                        </span>
                                                        {product.tag && (
                                                            <>
                                                                <span>•</span>
                                                                <span>{product.tag}</span>
                                                            </>
                                                        )}
                                                    </span>
                                                    <span className="block font-display font-medium uppercase text-sm sm:text-lg text-optic">
                                                        {product.name}
                                                    </span>
                                                    {product.description && (
                                                        <span className="hidden md:block font-mono text-[10px] uppercase text-ash mt-1 normal-case tracking-normal">
                                                            {product.description}
                                                        </span>
                                                    )}
                                                </span>
                                            </button>

                                            <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0">
                                                <span className="font-mono text-sm text-titanium">
                                                    {naira(product.price)}
                                                    {hasDiscount && (
                                                        <span className="ml-2 text-[10px] text-ash line-through">
                                                            {naira(product.compare_at_price!)}
                                                        </span>
                                                    )}
                                                </span>
                                                {soldOut ? (
                                                    <span className="border border-graphite px-4 py-2 font-mono text-[10px] tracking-[0.16em] uppercase text-ash">
                                                        Sold Out
                                                    </span>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => addToBag(product)}
                                                        className="bg-optic text-carbon px-4 py-2 sm:px-5 sm:py-2.5 font-mono text-[10px] font-medium tracking-[0.16em] uppercase hover:bg-titanium transition-colors"
                                                    >
                                                        + Quick Add
                                                    </button>
                                                )}
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="w-full grid grid-cols-2 xl:grid-cols-3 bg-graphite gap-[1px] flex-1">
                                {filteredProducts.map((product) => {
                                    const stock = stockOf(product);
                                    const soldOut = stock <= 0;
                                    const hasDiscount = !!(
                                        product.compare_at_price && product.compare_at_price > product.price
                                    );
                                    return (
                                        <article key={product.id} className="bg-charcoal flex flex-col justify-between group">
                                            <div
                                                className="relative aspect-[4/5] w-full overflow-hidden photo-paper cursor-pointer"
                                                onClick={() => setQuickView(product)}
                                            >
                                                <img
                                                    src={productImage(product)}
                                                    alt={product.name}
                                                    loading="lazy"
                                                    className={`w-full h-full object-contain photo-blend grayscale contrast-115 transition-transform duration-700 ${
                                                        soldOut ? 'opacity-40' : 'group-hover:scale-105'
                                                    }`}
                                                />

                                                {/* Badge pill */}
                                                <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-carbon/85 backdrop-blur-md border border-graphite px-2 py-1 sm:px-2.5 font-mono text-[8px] sm:text-[9px] tracking-[0.1em] sm:tracking-[0.16em] uppercase text-titanium">
                                                    {soldOut ? 'Sold Out' : product.tag || `${stock} In Stock`}
                                                </span>

                                                {hasDiscount && !soldOut && (
                                                    <span className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-optic text-carbon px-2 py-1 sm:px-2.5 font-mono text-[8px] sm:text-[9px] font-medium tracking-[0.1em] sm:tracking-[0.14em] uppercase">
                                                        Sale
                                                    </span>
                                                )}

                                                {soldOut ? (
                                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                                        <span className="border border-optic/70 bg-carbon/90 px-4 py-2 font-mono text-[10px] tracking-[0.22em] uppercase text-optic">
                                                            Sold Out
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <div
                                                        className="hidden md:block absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-carbon/95 border-t border-graphite p-3"
                                                        onClick={(event) => event.stopPropagation()}
                                                    >
                                                        <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase">
                                                            <button
                                                                type="button"
                                                                onClick={() => addToBag(product)}
                                                                className="py-2.5 bg-optic text-carbon hover:bg-titanium transition-colors"
                                                            >
                                                                Quick Add
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setQuickView(product)}
                                                                className="py-2.5 border border-graphite text-optic hover:border-optic transition-colors"
                                                            >
                                                                Inspect
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <div
                                                className="p-3 sm:p-4 lg:p-5 border-t border-graphite cursor-pointer"
                                                onClick={() => setQuickView(product)}
                                            >
                                                <div className="flex items-center justify-between gap-2 font-mono text-[9px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.14em] uppercase text-ash mb-1.5">
                                                    <span>{product.category}</span>
                                                    <span>{hasDiscount ? `Was ${naira(product.compare_at_price!)}` : ''}</span>
                                                </div>
                                                <div className="flex items-start justify-between gap-3">
                                                    <h3 className="font-display font-medium uppercase text-sm sm:text-base tracking-tight text-optic leading-snug">
                                                        {product.name}
                                                    </h3>
                                                    <span className="font-mono text-xs sm:text-sm text-titanium shrink-0">
                                                        {naira(product.price)}
                                                    </span>
                                                </div>
                                                <div className="mt-3 flex items-center gap-3">
                                                    <div className="flex-1 h-[2px] bg-graphite overflow-hidden">
                                                        <div
                                                            className="h-full bg-titanium"
                                                            style={{
                                                                width: `${
                                                                    soldOut ? 0 : Math.min(100, Math.max(6, stock * 4))
                                                                }%`,
                                                            }}
                                                        />
                                                    </div>
                                                    <span className="font-mono text-[9px] tracking-[0.12em] uppercase text-ash">
                                                        {soldOut ? 'Out of Stock' : `${stock} Left`}
                                                    </span>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>
            </main>

            {/* ==================== 4. SHARED ARCHIVE FOOTER ==================== */}
            <ArchiveFooter />

            {/* ==================== 5. FLOATING SOCIAL OVERLAY (WhatsApp / TikTok / Snapchat) ==================== */}
            <WhatsAppButton />

            {/* ==================== SEARCH OVERLAY ==================== */}
            {searchOpen && (
                <div className="fixed inset-0 z-50 bg-carbon/95 backdrop-blur-xl flex flex-col">
                    <div className="w-full px-4 sm:px-8 h-16 border-b border-graphite flex items-center justify-between">
                        <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-ash">Search Collection</span>
                        <button
                            type="button"
                            onClick={() => setSearchOpen(false)}
                            className="font-mono text-[11px] tracking-[0.18em] uppercase text-optic hover:text-ash"
                        >
                            Close [ESC]
                        </button>
                    </div>
                    <div className="w-full max-w-4xl mx-auto px-4 sm:px-8 pt-8 sm:pt-12 pb-8 flex-1 overflow-y-auto">
                        <input
                            ref={searchInputRef}
                            type="text"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search collection..."
                            className="w-full bg-transparent border-b border-optic pb-3 sm:pb-4 font-display text-2xl sm:text-5xl text-optic placeholder:text-ash/30 focus:outline-none"
                        />
                        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {searchResults.length === 0 ? (
                                <p className="col-span-full font-mono text-xs uppercase text-ash py-8">
                                    No pieces match “{searchQuery}”.
                                </p>
                            ) : (
                                searchResults.map((product) => (
                                    <button
                                        key={product.id}
                                        type="button"
                                        onClick={() => {
                                            setSearchOpen(false);
                                            setQuickView(product);
                                        }}
                                        className="text-left flex gap-4 p-3 bg-charcoal border border-graphite hover:border-optic transition-colors"
                                    >
                                        <span className="w-16 h-20 photo-paper border border-graphite shrink-0 overflow-hidden">
                                            <img
                                                src={productImage(product)}
                                                alt={product.name}
                                                className="w-16 h-20 object-contain photo-blend grayscale"
                                            />
                                        </span>
                                        <span className="flex flex-col justify-between min-w-0">
                                            <span>
                                                <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-ash">
                                                    {product.category}
                                                </span>
                                                <span className="block font-display text-sm uppercase text-optic truncate mt-1">
                                                    {product.name}
                                                </span>
                                            </span>
                                            <span className="block font-mono text-xs text-titanium">{naira(product.price)}</span>
                                        </span>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== QUICK-VIEW MODAL ==================== */}
            {quickView && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6">
                    <button
                        type="button"
                        aria-label="Close quick view"
                        onClick={() => setQuickView(null)}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />
                    <div className="relative z-10 w-full max-w-4xl h-full sm:h-[82vh] bg-charcoal border border-graphite grid grid-cols-1 md:grid-cols-2 overflow-hidden">
                        <button
                            type="button"
                            onClick={() => setQuickView(null)}
                            className="absolute top-4 right-4 z-20 bg-carbon/90 border border-graphite px-3 py-1.5 rounded-full font-mono text-[10px] tracking-[0.16em] uppercase hover:border-optic"
                        >
                            Close [×]
                        </button>

                        <div className="h-[30vh] sm:h-[38vh] md:h-full photo-paper border-b md:border-b-0 md:border-r border-graphite overflow-hidden">
                            <img
                                src={productImage(quickView)}
                                alt={quickView.name}
                                className="w-full h-full object-contain photo-blend grayscale contrast-115"
                            />
                        </div>

                        <div className="p-5 sm:p-8 flex flex-col justify-between overflow-y-auto">
                            <div>
                                <div className="flex items-center justify-between gap-3 font-mono text-[9px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.16em] uppercase text-ash mb-2 pr-20 sm:pr-24">
                                    <span className="truncate">SKU-GHR-{quickView.id}00</span>
                                    <span className="shrink-0">
                                        {stockOf(quickView) > 0 ? `${stockOf(quickView)} In Stock` : 'Sold Out'}
                                    </span>
                                </div>
                                <h3 className="font-display font-bold uppercase text-xl sm:text-3xl tracking-tight text-optic">
                                    {quickView.name}
                                </h3>
                                <p className="font-mono text-base sm:text-lg text-titanium mt-2 mb-5 sm:mb-6">
                                    {naira(quickView.price)}
                                    {quickView.compare_at_price && quickView.compare_at_price > quickView.price && (
                                        <span className="ml-3 text-sm text-ash line-through">
                                            {naira(quickView.compare_at_price)}
                                        </span>
                                    )}
                                </p>

                                <div className="border-t border-graphite pt-5 space-y-3 text-sm text-ash">
                                    <div className="flex justify-between font-mono text-[11px] uppercase">
                                        <span className="text-ash">Category</span>
                                        <span className="text-optic">{quickView.category}</span>
                                    </div>
                                    <div className="flex justify-between font-mono text-[11px] uppercase">
                                        <span className="text-ash">Availability</span>
                                        <span className="text-optic">
                                            {stockOf(quickView) > 0 ? `${stockOf(quickView)} In Stock` : 'Out of Stock'}
                                        </span>
                                    </div>
                                    {quickView.description && (
                                        <p className="text-xs leading-relaxed pt-2 text-ash/90">{quickView.description}</p>
                                    )}
                                </div>
                            </div>

                            <div className="mt-6 space-y-2">
                                <button
                                    type="button"
                                    disabled={stockOf(quickView) <= 0}
                                    onClick={() => {
                                        addToBag(quickView);
                                        setQuickView(null);
                                        setBagOpen(true);
                                    }}
                                    className="w-full bg-optic text-carbon py-3.5 sm:py-4 rounded-full font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-titanium transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    {stockOf(quickView) > 0 ? 'Add To Bag' : 'Sold Out'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setQuickView(null)}
                                    className="block w-full text-center py-3 font-mono text-[10px] tracking-[0.18em] uppercase text-ash hover:text-optic transition-colors"
                                >
                                    Continue Browsing →
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== SLIDE-OVER SHOPPING BAG ==================== */}
            {bagOpen && (
                <div className="fixed inset-0 z-50">
                    <button
                        type="button"
                        aria-label="Close bag"
                        onClick={() => setBagOpen(false)}
                        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
                    />
                    <aside className="absolute top-0 right-0 h-full w-full max-w-md bg-carbon border-l border-graphite flex flex-col justify-between">
                        <div className="px-6 py-5 border-b border-graphite flex items-center justify-between">
                            <span className="font-mono text-[11px] tracking-[0.2em] uppercase">Bag ({totalItems})</span>
                            <button
                                type="button"
                                onClick={() => setBagOpen(false)}
                                className="font-mono text-[11px] tracking-[0.16em] uppercase text-ash hover:text-optic"
                            >
                                Close [×]
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 divide-y divide-graphite">
                            {cart.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center py-20">
                                    <p className="font-display text-lg uppercase text-ash">Your cart is empty.</p>
                                    <button
                                        type="button"
                                        onClick={() => setBagOpen(false)}
                                        className="mt-3 font-mono text-[10px] tracking-[0.16em] uppercase text-optic underline underline-offset-4"
                                    >
                                        Start Shopping
                                    </button>
                                </div>
                            ) : (
                                cart.map((item) => (
                                    <div key={item.id} className="py-5 flex gap-4">
                                        <div className="w-16 h-20 photo-paper border border-graphite shrink-0 overflow-hidden">
                                            <img
                                                src={productImage(item)}
                                                alt={item.name}
                                                className="w-16 h-20 object-contain photo-blend grayscale"
                                            />
                                        </div>
                                        <div className="flex-1 flex flex-col justify-between min-w-0">
                                            <div>
                                                <div className="flex items-start justify-between gap-2">
                                                    <h4 className="font-display text-sm uppercase text-optic leading-snug">{item.name}</h4>
                                                    <button
                                                        type="button"
                                                        aria-label={`Remove ${item.name}`}
                                                        onClick={() => removeFromCart(item.id)}
                                                        className="font-mono text-xs text-ash hover:text-optic"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                                <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-ash mt-1">
                                                    {item.category} — {naira(item.price)}
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between pt-3">
                                                <div className="flex items-center border border-graphite font-mono text-xs">
                                                    <button
                                                        type="button"
                                                        aria-label="Decrease quantity"
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        className="px-2.5 py-1 hover:bg-charcoal"
                                                    >
                                                        −
                                                    </button>
                                                    <span className="px-3 py-1">{item.quantity}</span>
                                                    <button
                                                        type="button"
                                                        aria-label="Increase quantity"
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="px-2.5 py-1 hover:bg-charcoal"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                                <span className="font-mono text-xs text-titanium">
                                                    {naira(item.price * item.quantity)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="p-6 border-t border-graphite bg-charcoal">
                            <div className="flex items-center justify-between font-mono text-xs uppercase mb-4">
                                <span className="text-ash">Total Loadout</span>
                                <span className="text-optic text-base font-medium">{naira(totalPrice)}</span>
                            </div>
                            <button
                                type="button"
                                disabled={cart.length === 0}
                                onClick={goToCheckout}
                                className="w-full bg-optic text-carbon py-4 rounded-full font-mono text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-titanium transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                Checkout Order
                            </button>
                        </div>
                    </aside>
                </div>
            )}

            {/* ==================== TOAST ==================== */}
            {toast && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-optic text-carbon px-5 py-2.5 rounded-full font-mono text-[10px] font-medium tracking-[0.18em] uppercase shadow-xl">
                    {toast}
                </div>
            )}
        </div>
    );
};

export default Shop;
