import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listProducts } from '../lib/api';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import WhatsAppButton from '../components/WhatsAppButton';
import ArchiveFooter from '../components/ArchiveFooter';
import logo from '../assets/logo.png';
import heroWide from '../assets/gohard.png';
import heroTight from '../assets/gohard22.jpeg';
import heroLineup from '../assets/image1.jpeg';

const HERO_SLIDES = [
    { label: '01 / GOHARDREPUBLIC — THE MOVEMENT', image: heroWide, imgClass: 'brightness-[0.5]' },
    { label: '02 / BORN FROM THE GRIND', image: heroTight, imgClass: 'brightness-[0.52]' },
    { label: '03 / CHASE GREATNESS', image: heroLineup, imgClass: 'brightness-[0.4]' },
];

const TICKER_ITEMS = [
    'WEAR STRUGGLE LIKE A BADGE',
    'HUSTLE TURNS INTO LEGACY',
    'PASSION MEETS PURPOSE',
    "GO HARD OR DON'T GO AT ALL",
    'BORN FROM THE GRIND',
    'PROGRESS LIKE A CROWN',
];

const WHATSAPP_NUMBER = '2348069372600';
const TIKTOK_URL = 'https://www.tiktok.com/@gohardrepublic';
const SNAPCHAT_URL = 'https://snapchat.com/t/oKbuEh5Y';

const MOSAIC_LAYOUT = [
    { span: 'md:col-span-7', height: 'h-[260px] sm:h-[420px] lg:h-[520px]', hot: 'top-[44%] left-[48%]' },
    { span: 'md:col-span-5', height: 'h-[260px] sm:h-[420px] lg:h-[520px]', hot: 'top-[38%] left-[52%]' },
    { span: 'md:col-span-5', height: 'h-[230px] sm:h-[340px] lg:h-[400px]', hot: 'top-[46%] left-[44%]' },
    { span: 'md:col-span-7', height: 'h-[230px] sm:h-[340px] lg:h-[400px]', hot: 'top-[55%] left-[56%]' },
];

const naira = (value: number) => `₦${value.toLocaleString('en-US')}`;

const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const productImage = (product: Product) => product.image_url || product.image || '';

const Home: React.FC = () => {
    const { cart, addToCart, removeFromCart, updateQuantity, totalPrice, totalItems, setIsCartOpen } = useCart();

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [heroIndex, setHeroIndex] = useState(0);
    const [filter, setFilter] = useState('All');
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

    /* ---------- Hero autoplay ---------- */
    useEffect(() => {
        const timer = window.setInterval(() => {
            setHeroIndex((index) => (index + 1) % HERO_SLIDES.length);
        }, 6000);
        return () => window.clearInterval(timer);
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

    /* ---------- Cart (shared CartContext; old checkout drawer takes over at Checkout) ---------- */
    const addToBag = useCallback(
        (product: Product) => {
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
        const set = new Set(products.map((p) => p.category).filter(Boolean) as string[]);
        return ['All', ...Array.from(set).sort()];
    }, [products]);

    const filteredProducts = useMemo(() => {
        if (filter === 'All') return products;
        return products.filter((p) => (p.category || '').toLowerCase() === filter.toLowerCase());
    }, [products, filter]);

    const featured = products.length > 0 ? products[heroIndex % products.length] : null;
    const mosaicItems = useMemo(() => {
        if (products.length === 0) return [];
        return MOSAIC_LAYOUT.map((_, index) => products[index % products.length]);
    }, [products]);

    const searchResults = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return products;
        return products.filter(
            (p) =>
                (p.name || '').toLowerCase().includes(q) ||
                (p.category || '').toLowerCase().includes(q),
        );
    }, [products, searchQuery]);

    const slide = HERO_SLIDES[heroIndex];

    return (
        <div id="top" className="bg-carbon text-optic font-body antialiased overflow-x-hidden">
            {/* ==================== 1. FLOATING MINIMAL TOP BAR ==================== */}
            <header className="fixed top-0 inset-x-0 z-40 bg-carbon/80 backdrop-blur-xl border-b border-graphite">
                <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="flex items-center gap-3 text-optic shrink-0"
                        aria-label="GoHardRepublic Home"
                    >
                        <img src={logo} alt="GOHARDREPUBLIC" className="h-8 w-auto invert" />
                        <span className="hidden sm:block font-display font-bold text-sm tracking-[0.18em] uppercase">
                            REPUBLIC
                        </span>
                    </button>

                    <nav className="hidden md:flex items-center gap-8 font-mono text-[10px] tracking-[0.2em] uppercase text-ash">
                        <button
                            type="button"
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            className="text-optic border-b border-optic pb-0.5"
                        >
                            Home
                        </button>
                        <Link to="/shop" className="hover:text-optic transition-colors">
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
                            <button
                                type="button"
                                onClick={() => {
                                    setMobileOpen(false);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="py-4 text-left text-optic hover:text-ash transition-colors"
                            >
                                Home
                            </button>
                            <Link to="/shop" onClick={() => setMobileOpen(false)} className="py-4 text-ash hover:text-optic transition-colors">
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

            {/* ==================== 2. ELEVATED CINEMA-GRADE HERO ==================== */}
            <section className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden border-b border-graphite pt-16 bg-carbon">
                {/* 3-Slide Campaign Backdrop Stack */}
                <div className="absolute inset-0 z-0">
                    {HERO_SLIDES.map((item, index) => (
                        <div key={item.label} className={`hero-slide absolute inset-0 ${index === heroIndex ? 'active' : ''}`}>
                            <img
                                src={item.image}
                                alt={item.label}
                                className={`w-full h-full object-cover object-center grayscale contrast-125 ${item.imgClass}`}
                            />
                        </div>
                    ))}
                </div>

                {/* Vignette + scrim + film grain */}
                <div className="absolute inset-0 z-[1] bg-[radial-gradient(circle_at_center,transparent_0%,rgba(9,9,11,0.72)_78%,#09090B_100%)] pointer-events-none" />
                <div className="absolute inset-0 z-[1] bg-gradient-to-t from-carbon via-carbon/35 to-carbon/55 pointer-events-none" />
                <div className="absolute inset-0 z-[2] film-grain" />

                {/* Ultra-thin architectural coordinate grid lines */}
                <div className="absolute inset-0 z-[2] pointer-events-none">
                    <div className="hidden lg:block absolute inset-y-0 left-12 w-px bg-optic/[0.06]" />
                    <div className="hidden lg:block absolute inset-y-0 right-12 w-px bg-optic/[0.06]" />
                    <div className="absolute inset-x-0 top-24 h-px bg-optic/[0.06]" />
                    <div className="hidden md:flex absolute top-28 left-12 right-12 justify-between font-mono text-[9px] tracking-[0.22em] uppercase text-ash/70">
                        <span>LAGOS / NGA</span>
                        <span>{slide.label}</span>
                        <span>EST. 2026</span>
                    </div>
                </div>

                <div className="h-16 sm:h-24" />

                {/* Centerpiece display lockup & controls */}
                <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 pb-10 sm:pb-14">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-end">
                        {/* Left: headline & CTAs */}
                        <div className="lg:col-span-8">
                            <div className="inline-flex items-center gap-2.5 border border-graphite bg-charcoal/80 backdrop-blur-md px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.22em] uppercase text-titanium mb-4 sm:mb-6">
                                <span className="w-1.5 h-1.5 rounded-full bg-optic" />
                                <span>{slide.label}</span>
                            </div>

                            <h1 className="font-syne font-extrabold uppercase text-optic text-[clamp(2.05rem,7.2vw,5.9rem)] leading-[0.88] tracking-[-0.04em]">
                                <span className="block">Born From</span>
                                <span className="block">The Grind.</span>
                                <span className="block text-ash/90 font-display font-bold tracking-[-0.03em] mt-1">
                                    Chase Greatness.
                                </span>
                            </h1>

                            <p className="mt-4 sm:mt-6 max-w-xl text-[13px] sm:text-base text-ash leading-relaxed font-light">
                                “The name Gohard came from the grind — from days when nothing came easy, but giving up was
                                never an option. It’s more than a word; it’s a lifestyle.”
                            </p>

                            <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => scrollToId('new-arrivals')}
                                    className="inline-flex items-center gap-3 bg-optic text-carbon px-6 py-3 sm:px-7 sm:py-3.5 rounded-full font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-titanium transition-colors"
                                >
                                    <span>Shop Collection</span>
                                    <span>→</span>
                                </button>
                                <Link
                                    to="/about"
                                    className="inline-flex items-center gap-3 border border-graphite bg-carbon/60 backdrop-blur-md text-optic px-6 py-3 sm:px-7 sm:py-3.5 rounded-full font-mono text-[10px] sm:text-[11px] tracking-[0.18em] uppercase hover:border-optic transition-colors"
                                >
                                    <span>Our Manifesto</span>
                                </Link>
                            </div>
                        </div>

                        {/* Right: floating featured piece peek card */}
                        <div className="lg:col-span-4 flex justify-start lg:justify-end">
                            <div className="w-full max-w-sm bg-charcoal/85 backdrop-blur-xl border border-graphite p-4">
                                <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.2em] uppercase text-ash mb-3">
                                    <span>Featured Piece</span>
                                    <span className="text-titanium">0{heroIndex + 1} / 0{HERO_SLIDES.length}</span>
                                </div>
                                {featured ? (
                                    <div className="flex gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setQuickView(featured)}
                                            aria-label={`Inspect ${featured.name}`}
                                            className="w-20 h-24 photo-paper border border-graphite overflow-hidden shrink-0"
                                        >
                                            <img
                                                src={productImage(featured)}
                                                alt={featured.name}
                                                className="w-full h-full object-contain photo-blend grayscale contrast-115"
                                            />
                                        </button>
                                        <div className="flex-1 flex flex-col justify-between min-w-0">
                                            <div>
                                                <button
                                                    type="button"
                                                    onClick={() => setQuickView(featured)}
                                                    className="block text-left font-display font-medium uppercase text-sm text-optic leading-snug truncate w-full"
                                                >
                                                    {featured.name}
                                                </button>
                                                <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-ash mt-1">
                                                    {featured.category}
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between gap-2 pt-2">
                                                <span className="font-mono text-xs text-titanium">{naira(featured.price)}</span>
                                                <button
                                                    type="button"
                                                    disabled={(featured.stock_quantity ?? 1) <= 0}
                                                    onClick={() => addToBag(featured)}
                                                    className="bg-optic text-carbon px-3 py-1.5 font-mono text-[9px] font-medium tracking-[0.16em] uppercase hover:bg-titanium transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                                >
                                                    + Quick Add
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="py-4 font-mono text-[10px] uppercase tracking-[0.18em] text-ash">
                                        Loading the collection…
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Campaign switcher controls & progress bar */}
                    <div className="mt-7 sm:mt-10 pt-4 sm:pt-5 border-t border-optic/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-6 font-mono text-[10px] tracking-[0.18em] uppercase">
                            {HERO_SLIDES.map((item, index) => (
                                <button
                                    key={item.label}
                                    type="button"
                                    onClick={() => setHeroIndex(index)}
                                    className={`pb-1 border-b transition-colors ${
                                        index === heroIndex
                                            ? 'text-optic border-optic'
                                            : 'text-ash border-transparent hover:text-optic'
                                    }`}
                                >
                                    0{index + 1}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 max-w-md h-[1px] bg-graphite relative overflow-hidden">
                            <div key={heroIndex} className="h-full bg-optic hero-progress-active" />
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                aria-label="Previous slide"
                                onClick={() => setHeroIndex((heroIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                                className="w-8 h-8 border border-graphite hover:border-optic flex items-center justify-center font-mono text-xs text-optic transition-colors"
                            >
                                ←
                            </button>
                            <button
                                type="button"
                                aria-label="Next slide"
                                onClick={() => setHeroIndex((heroIndex + 1) % HERO_SLIDES.length)}
                                className="w-8 h-8 border border-graphite hover:border-optic flex items-center justify-center font-mono text-xs text-optic transition-colors"
                            >
                                →
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* ==================== 3. SLIM MONOCHROME TICKER STRIP ==================== */}
            <div className="ticker-wrap w-full bg-charcoal border-b border-graphite overflow-hidden py-3 select-none">
                <div className="ticker-track font-mono text-[11px] tracking-[0.22em] uppercase text-ash">
                    {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, index) => (
                        <React.Fragment key={`${item}-${index}`}>
                            <span className="mx-6">{item}</span>
                            <span className="text-optic/40">•</span>
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* ==================== 4. ASYMMETRIC EDITORIAL LOOKBOOK MOSAIC ==================== */}
            <section id="collection" className="w-full px-4 sm:px-8 lg:px-12 py-12 sm:py-20 lg:py-24 border-b border-graphite scroll-mt-16">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-10">
                    <div>
                        <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-ash mb-2">
                            Equipping The Bold &amp; The Relentless
                        </p>
                        <h2 className="font-display font-bold uppercase text-2xl sm:text-5xl tracking-[-0.03em]">
                            The Collection
                        </h2>
                    </div>
                    <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-ash">
                        Tap a hotspot to inspect the piece
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {mosaicItems.map((product, index) => {
                        const layout = MOSAIC_LAYOUT[index];
                        const stock = product.stock_quantity ?? 0;
                        return (
                            <div
                                key={`${product.id}-${index}`}
                                className={`${layout.span} relative ${layout.height} photo-paper border border-graphite overflow-hidden group`}
                            >
                                <img
                                    src={productImage(product)}
                                    alt={product.name}
                                    className="w-full h-full object-contain photo-blend grayscale contrast-110 transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-carbon/85 via-carbon/10 to-transparent pointer-events-none" />

                                <button
                                    type="button"
                                    onClick={() => setQuickView(product)}
                                    aria-label={`Inspect ${product.name}`}
                                    className={`node-pulse absolute ${layout.hot} w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-carbon/85 border border-optic text-optic font-mono text-[10px] flex items-center justify-center hover:bg-optic hover:text-carbon transition-colors`}
                                >
                                    +
                                </button>

                                <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 flex items-end justify-between gap-3 sm:gap-4 font-mono text-[9px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.16em] uppercase">
                                    <div className="min-w-0">
                                        <p className="text-ash">
                                            Look 0{index + 1} {stock <= 0 ? '— Sold Out' : ''}
                                        </p>
                                        <p className="text-optic text-xs mt-0.5 truncate">{product.name}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setQuickView(product)}
                                        className="shrink-0 underline underline-offset-4 text-titanium hover:text-optic"
                                    >
                                        Inspect →
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* ==================== 5. HAIRLINE-DIVIDED CATALOG SECTION ==================== */}
            <section id="new-arrivals" className="w-full bg-carbon border-b border-graphite scroll-mt-16">
                <div className="w-full px-4 sm:px-8 lg:px-12 pt-12 sm:pt-16 pb-6 sm:pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 border-b border-graphite">
                    <div>
                        <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-ash mb-2">Latest Drops</p>
                        <h2 className="font-display font-bold uppercase text-2xl sm:text-5xl tracking-[-0.03em]">
                            New Arrivals
                        </h2>
                    </div>

                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:gap-8 font-mono text-[10px] sm:text-[11px] tracking-[0.16em] sm:tracking-[0.18em] uppercase">
                            {categories.map((category) => {
                                const active = filter.toLowerCase() === category.toLowerCase();
                                return (
                                    <button
                                        key={category}
                                        type="button"
                                        onClick={() => setFilter(category)}
                                        className={`pb-2 border-b transition-colors ${
                                            active
                                                ? 'border-optic text-optic'
                                                : 'border-transparent text-ash hover:text-optic'
                                        }`}
                                    >
                                        {category}
                                    </button>
                                );
                            })}
                        </div>
                        <Link
                            to="/shop"
                            className="hidden sm:inline-flex items-center gap-2 pb-2 border-b border-transparent hover:border-optic font-mono text-[10px] tracking-[0.18em] uppercase text-titanium hover:text-optic transition-colors"
                        >
                            View All →
                        </Link>
                    </div>
                </div>

                {loading ? (
                    <div className="w-full grid grid-cols-2 lg:grid-cols-4 bg-graphite gap-[1px]">
                        {Array.from({ length: 4 }).map((_, index) => (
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
                ) : filteredProducts.length > 0 ? (
                    <div className="w-full grid grid-cols-2 lg:grid-cols-4 bg-graphite gap-[1px]">
                        {filteredProducts.map((product) => {
                            const stock = product.stock_quantity ?? 0;
                            const soldOut = stock <= 0;
                            const hasDiscount = !!(product.compare_at_price && product.compare_at_price > product.price);
                            const discount = hasDiscount
                                ? Math.round(((product.compare_at_price! - product.price) / product.compare_at_price!) * 100)
                                : 0;

                            return (
                                <article key={product.id} className="bg-charcoal flex flex-col justify-between group">
                                    {/* Vertical 4:5 frame */}
                                    <div
                                        className="relative aspect-[4/5] w-full overflow-hidden photo-paper cursor-pointer"
                                        onClick={() => setQuickView(product)}
                                    >
                                        <img
                                            src={productImage(product)}
                                            alt={product.name}
                                            loading="lazy"
                                            className={`w-full h-full object-contain photo-blend grayscale contrast-115 transition-transform duration-700 group-hover:scale-105 ${
                                                soldOut ? 'opacity-40' : ''
                                            }`}
                                        />

                                        {/* Stock pill */}
                                        <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-carbon/85 backdrop-blur-md border border-graphite px-2 py-1 sm:px-2.5 rounded-full font-mono text-[8px] sm:text-[9px] tracking-[0.1em] sm:tracking-[0.14em] uppercase text-titanium">
                                            {soldOut ? 'Out Of Stock' : `${stock} In Stock`}
                                        </span>

                                        {/* Tag / discount pill */}
                                        {(product.tag || hasDiscount) && (
                                            <span className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-optic text-carbon px-2 py-1 sm:px-2.5 rounded-full font-mono text-[8px] sm:text-[9px] font-medium tracking-[0.1em] sm:tracking-[0.14em] uppercase">
                                                {hasDiscount ? `-${discount}% Off` : product.tag}
                                            </span>
                                        )}

                                        {soldOut && (
                                            <span className="absolute inset-0 m-auto h-fit w-fit border border-optic/40 bg-carbon/85 px-4 py-2 font-mono text-[10px] tracking-[0.2em] uppercase text-optic">
                                                Sold Out
                                            </span>
                                        )}

                                        {/* Hover quick-add overlay */}
                                        <div
                                            className="hidden md:block absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-carbon/95 border-t border-graphite p-3"
                                            onClick={(event) => event.stopPropagation()}
                                        >
                                            <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase">
                                                <button
                                                    type="button"
                                                    disabled={soldOut}
                                                    onClick={() => addToBag(product)}
                                                    className="py-2.5 bg-optic text-carbon hover:bg-titanium transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                                >
                                                    {soldOut ? 'Unavailable' : 'Quick Add'}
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
                                    </div>

                                    {/* Metadata */}
                                    <div className="p-3 sm:p-4 lg:p-5 border-t border-graphite cursor-pointer" onClick={() => setQuickView(product)}>
                                        <div className="flex items-center justify-between font-mono text-[9px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.14em] uppercase text-ash mb-1.5 gap-2">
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

                                        {/* Minimal stock progress bar */}
                                        <div className="mt-3 flex items-center gap-3">
                                            <div className="flex-1 h-[2px] bg-graphite overflow-hidden">
                                                <div
                                                    className="h-full bg-titanium"
                                                    style={{ width: `${soldOut ? 0 : Math.min(100, Math.max(6, stock * 4))}%` }}
                                                />
                                            </div>
                                            <span className="font-mono text-[9px] tracking-[0.12em] uppercase text-ash">
                                                {soldOut ? 'Sold Out' : `${stock} Left`}
                                            </span>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="w-full px-4 py-24 text-center">
                        <p className="font-display uppercase text-2xl text-ash">No products found in this range</p>
                        <button
                            type="button"
                            onClick={() => setFilter('All')}
                            className="mt-5 font-mono text-[10px] tracking-[0.2em] uppercase text-optic underline underline-offset-4 hover:text-titanium"
                        >
                            Reset All Filters
                        </button>
                    </div>
                )}

                <div className="w-full px-4 sm:px-8 lg:px-12 py-6 flex sm:hidden justify-center border-t border-graphite">
                    <Link to="/shop" className="font-mono text-[10px] tracking-[0.18em] uppercase text-titanium hover:text-optic">
                        View All →
                    </Link>
                </div>
            </section>

            {/* ==================== 6. SPLIT HORIZONTAL MANIFESTO SPREAD ==================== */}
            <section id="manifesto" className="w-full border-b border-graphite bg-carbon scroll-mt-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-graphite">
                    {/* Left: huge white typographic statement */}
                    <div className="lg:col-span-7 p-5 sm:p-10 lg:p-16 flex flex-col justify-between min-h-0 sm:min-h-[380px]">
                        <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-ash mb-4 sm:mb-6">The Manifesto</p>
                        <h2 className="font-display font-bold uppercase text-[clamp(1.65rem,5.4vw,4.5rem)] leading-[0.98] sm:leading-[0.95] tracking-[-0.03em] text-optic">
                            This isn’t just a brand.
                            <span className="block text-ash">It’s a family.</span>
                            <span className="block">It’s a statement.</span>
                        </h2>
                        <p className="mt-7 sm:mt-10 font-mono text-[9px] sm:text-[11px] tracking-[0.16em] sm:tracking-[0.18em] uppercase text-ash max-w-xl">
                            It’s GOHARDREPUBLIC — where we go hard or we don’t go at all.
                        </p>
                    </div>

                    {/* Right: brand facts + two pillars + CTA */}
                    <div className="lg:col-span-5 p-5 sm:p-10 lg:p-16 flex flex-col justify-between gap-7 sm:gap-10 bg-charcoal/60">
                        <div className="grid grid-cols-3 gap-3 sm:gap-4 pb-6 sm:pb-8 border-b border-graphite">
                            <div>
                                <p className="font-display font-bold text-lg sm:text-3xl text-optic leading-tight">2026</p>
                                <p className="font-mono text-[9px] tracking-[0.14em] uppercase text-ash mt-1">Est. Timeline</p>
                            </div>
                            <div>
                                <p className="font-display font-bold text-lg sm:text-3xl text-optic leading-tight">LAGOS</p>
                                <p className="font-mono text-[9px] tracking-[0.14em] uppercase text-ash mt-1">/ NGA Sector</p>
                            </div>
                            <div>
                                <p className="font-display font-bold text-lg sm:text-3xl text-optic leading-tight">3 WORDS</p>
                                <p className="font-mono text-[9px] tracking-[0.14em] uppercase text-ash mt-1">Bold · Real · Relentless</p>
                            </div>
                        </div>

                        <div className="space-y-8 divide-y divide-graphite">
                            <div>
                                <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-titanium mb-2">
                                    01 / The Lifestyle
                                </p>
                                <p className="text-sm text-ash leading-relaxed">
                                    It’s the mindset of those who wake up hungry and chase greatness with everything they’ve got.
                                </p>
                            </div>
                            <div className="pt-8">
                                <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-titanium mb-2">
                                    02 / The Progress
                                </p>
                                <p className="text-sm text-ash leading-relaxed">
                                    We wear our struggle like a badge, and our progress like a crown. Keep pushing anyway.
                                </p>
                            </div>
                        </div>

                        <Link
                            to="/about"
                            className="w-fit inline-flex items-center gap-3 border border-optic px-6 py-3 sm:px-7 sm:py-3.5 rounded-full font-mono text-[10px] sm:text-[11px] tracking-[0.18em] sm:tracking-[0.2em] uppercase text-optic hover:bg-optic hover:text-carbon transition-colors"
                        >
                            <span>Join The Movement</span>
                            <span>→</span>
                        </Link>
                    </div>
                </div>
            </section>

            {/* ==================== 7. SHARED ARCHIVE FOOTER ==================== */}
            <ArchiveFooter />

            {/* ==================== 8. FLOATING SOCIAL OVERLAY (WhatsApp / TikTok / Snapchat) ==================== */}
            <WhatsAppButton />

            {/* ==================== LIVE SEARCH OVERLAY ==================== */}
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
                    <div className="w-full max-w-4xl mx-auto px-4 sm:px-8 pt-12 pb-8 flex-1 overflow-y-auto">
                        <input
                            ref={searchInputRef}
                            type="text"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search collection..."
                            className="w-full bg-transparent border-b border-optic pb-4 font-display text-3xl sm:text-5xl text-optic placeholder:text-ash/30 focus:outline-none"
                        />
                        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {searchResults.length === 0 ? (
                                <p className="font-mono text-xs uppercase text-ash">
                                    No garments found matching “{searchQuery}”.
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
                                        className="flex items-center gap-4 p-3 bg-charcoal border border-graphite hover:border-titanium text-left transition-colors"
                                    >
                                        <span className="w-16 h-20 photo-paper overflow-hidden shrink-0">
                                            <img
                                                src={productImage(product)}
                                                alt={product.name}
                                                className="w-16 h-20 object-contain photo-blend grayscale"
                                            />
                                        </span>
                                        <div>
                                            <p className="font-mono text-[9px] text-ash uppercase tracking-[0.16em]">{product.category}</p>
                                            <p className="font-display text-sm uppercase text-optic mt-0.5">{product.name}</p>
                                            <p className="font-mono text-xs text-titanium mt-1">{naira(product.price)}</p>
                                        </div>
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

                        {/* Left image */}
                        <div className="h-[30vh] sm:h-[38vh] md:h-full photo-paper border-b md:border-b-0 md:border-r border-graphite overflow-hidden">
                            <img
                                src={productImage(quickView)}
                                alt={quickView.name}
                                className="w-full h-full object-contain photo-blend grayscale contrast-115"
                            />
                        </div>

                        {/* Right info */}
                        <div className="p-5 sm:p-8 flex flex-col justify-between overflow-y-auto">
                            <div>
                                <div className="flex items-center justify-between gap-2 font-mono text-[9px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.16em] uppercase text-ash mb-2 pr-20 sm:pr-24">
                                    <span>SKU-GHR-{quickView.id}00</span>
                                    <span className={(quickView.stock_quantity ?? 0) > 0 ? 'text-titanium' : 'text-ash'}>
                                        {(quickView.stock_quantity ?? 0) > 0 ? `${quickView.stock_quantity} In Stock` : 'Out Of Stock'}
                                    </span>
                                </div>
                                <h3 className="font-display font-bold uppercase text-xl sm:text-3xl tracking-tight text-optic">
                                    {quickView.name}
                                </h3>
                                <p className="font-mono text-lg text-titanium mt-2 mb-6">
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
                                            {(quickView.stock_quantity ?? 0) > 0
                                                ? `${quickView.stock_quantity} In Stock`
                                                : 'Out Of Stock'}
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
                                    disabled={(quickView.stock_quantity ?? 0) <= 0}
                                    onClick={() => {
                                        addToBag(quickView);
                                        setQuickView(null);
                                        setBagOpen(true);
                                    }}
                                    className="w-full bg-optic text-carbon py-4 rounded-full font-mono text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-titanium transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    {(quickView.stock_quantity ?? 0) > 0 ? 'Add To Bag' : 'Sold Out'}
                                </button>
                                <Link
                                    to="/shop"
                                    className="block w-full text-center py-3 font-mono text-[10px] tracking-[0.18em] uppercase text-ash hover:text-optic transition-colors"
                                >
                                    View Full Collection →
                                </Link>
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
                                        onClick={() => {
                                            setBagOpen(false);
                                            window.setTimeout(() => scrollToId('new-arrivals'), 60);
                                        }}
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

export default Home;
