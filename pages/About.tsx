import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Shield, Trophy, Users } from 'lucide-react';
import { listProducts } from '../lib/api';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import WhatsAppButton from '../components/WhatsAppButton';
import ArchiveFooter from '../components/ArchiveFooter';
import logo from '../assets/logo.png';
import grindImage from '../assets/image2.jpeg';
import heroTexture from '../assets/gohard2.png';

const WHATSAPP_NUMBER = '2348069372600';
const TIKTOK_URL = 'https://www.tiktok.com/@gohardrepublic';
const SNAPCHAT_URL = 'https://snapchat.com/t/oKbuEh5Y';

const naira = (value: number) => `₦${value.toLocaleString('en-US')}`;
const productImage = (product: Product) => product.image_url || product.image || '';
const stockOf = (product: Product) => product.stock_quantity ?? 0;

const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const PILLARS = [
    { numeral: 'I', label: 'THE BOLD' },
    { numeral: 'II', label: 'THE REAL' },
    { numeral: 'III', label: 'THE RELENTLESS' },
];

const About: React.FC = () => {
    const { cart, addToCart, removeFromCart, updateQuantity, totalPrice, totalItems, setIsCartOpen } = useCart();

    const [products, setProducts] = useState<Product[]>([]);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [bagOpen, setBagOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [quickView, setQuickView] = useState<Product | null>(null);
    const [toast, setToast] = useState<string | null>(null);
    const toastTimer = useRef<number | undefined>(undefined);
    const searchInputRef = useRef<HTMLInputElement | null>(null);

    /* ---------- Products (for search + quick view) ---------- */
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await listProducts();
                // Live catalogue only — no mocks or hardcoded products.
                setProducts(data);
            } catch (error) {
                console.error('Products fetch failed:', error);
                setProducts([]);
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

    const searchResults = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return products;
        return products.filter(
            (product) =>
                (product.name || '').toLowerCase().includes(q) ||
                (product.category || '').toLowerCase().includes(q),
        );
    }, [products, searchQuery]);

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
                        <Link to="/shop" className="hover:text-optic transition-colors">
                            Shop
                        </Link>
                        <Link to="/about" className="text-optic border-b border-optic pb-0.5">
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
                            <Link to="/shop" onClick={() => setMobileOpen(false)} className="py-4 text-ash hover:text-optic transition-colors">
                                Shop
                            </Link>
                            <Link to="/about" onClick={() => setMobileOpen(false)} className="py-4 text-optic">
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

            <main className="flex-1 pt-16">
                {/* ==================== 2. MANIFESTO HERO ==================== */}
                <section className="relative w-full min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden border-b border-graphite bg-carbon">
                    <div className="absolute inset-0 z-0">
                        <img
                            src={heroTexture}
                            alt=""
                            aria-hidden
                            className="w-full h-full object-cover object-center grayscale contrast-125 brightness-[0.32] opacity-60"
                        />
                    </div>
                    <div className="absolute inset-0 z-[1] bg-[radial-gradient(circle_at_center,transparent_0%,rgba(9,9,11,0.72)_78%,#09090B_100%)] pointer-events-none" />
                    <div className="absolute inset-0 z-[1] bg-gradient-to-t from-carbon via-carbon/35 to-carbon/55 pointer-events-none" />
                    <div className="absolute inset-0 z-[2] film-grain" />

                    <div className="absolute inset-0 z-[2] pointer-events-none">
                        <div className="hidden lg:block absolute inset-y-0 left-12 w-px bg-optic/[0.06]" />
                        <div className="hidden lg:block absolute inset-y-0 right-12 w-px bg-optic/[0.06]" />
                        <div className="absolute inset-x-0 top-24 h-px bg-optic/[0.06]" />
                        <div className="hidden md:flex absolute top-28 left-12 right-12 justify-between font-mono text-[9px] tracking-[0.22em] uppercase text-ash/70">
                            <span>LAGOS / NGA</span>
                            <span>ESTABLISHED IN GRIT</span>
                            <span>EST. 2026</span>
                        </div>
                    </div>

                    <div className="h-16 sm:h-24" />

                    <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 pb-10">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-end">
                            <div className="lg:col-span-8">
                                <div className="inline-flex items-center gap-2.5 border border-graphite bg-charcoal/80 backdrop-blur-md px-3.5 py-1.5 rounded-full font-mono text-[9px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.22em] uppercase text-titanium mb-4 sm:mb-6">
                                    <span className="w-1.5 h-1.5 rounded-full bg-optic" />
                                    <span>Established In Grit</span>
                                </div>

                                <h1 className="font-syne font-extrabold uppercase text-optic text-[clamp(2.2rem,10vw,7.4rem)] leading-[0.86] tracking-[-0.04em]">
                                    <span className="block">Gohard</span>
                                    <span className="block text-ash/90 font-display font-bold tracking-[-0.03em] mt-1">
                                        Republic.
                                    </span>
                                </h1>

                                <div className="mt-6 sm:mt-8 max-w-lg border-l border-graphite pl-4 sm:pl-7">
                                    <p className="text-[13px] sm:text-base text-ash leading-relaxed font-light">
                                        “Excellence is not an act, but a habit.
                                        <br />
                                        Hone your discipline.
                                        <br />
                                        Own the result.”
                                    </p>
                                </div>

                                <div className="mt-7 sm:mt-9 flex items-center gap-6 sm:gap-12">
                                    <div>
                                        <p className="font-mono text-[9px] sm:text-[10px] tracking-[0.22em] uppercase text-ash">Timeline</p>
                                        <p className="font-display font-bold text-lg sm:text-2xl uppercase tracking-tight text-optic mt-1.5">
                                            EST. 2026
                                        </p>
                                    </div>
                                    <div className="h-10 w-px bg-graphite" />
                                    <div>
                                        <p className="font-mono text-[9px] sm:text-[10px] tracking-[0.22em] uppercase text-ash">Sector</p>
                                        <p className="font-display font-bold text-lg sm:text-2xl uppercase tracking-tight text-optic mt-1.5">
                                            LAGOS / NGA
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Right — ghost text + standard card */}
                            <div className="hidden lg:flex lg:col-span-4 justify-end">
                                <div className="flex flex-col items-end gap-8 text-right">
                                    <span aria-hidden className="select-none font-display font-bold text-[5.5rem] leading-[0.82] tracking-[-0.02em] text-optic/[0.05] uppercase">
                                        Noire
                                        <br />
                                        Elite
                                    </span>
                                    <div className="border border-graphite bg-charcoal/80 backdrop-blur-md px-8 py-6">
                                        <p className="font-mono text-[9px] tracking-[0.22em] uppercase text-ash">The Standard</p>
                                        <p className="mt-2 font-display font-bold text-2xl uppercase tracking-tight text-optic">
                                            No compromise.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 pb-6 sm:pb-7 flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={() => scrollToId('manifesto')}
                            className="group inline-flex items-center gap-3 sm:gap-4 font-mono text-[9px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.2em] uppercase text-ash hover:text-optic transition-colors"
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-optic animate-pulse" />
                            <span className="h-px w-8 sm:w-10 bg-optic/40 transition-all duration-500 group-hover:w-16 group-hover:bg-optic" />
                            <span>Scroll To Manifesto</span>
                        </button>
                        <span className="hidden sm:inline font-mono text-[9px] tracking-[0.22em] uppercase text-ash/60">
                            GoHard Republic © 2026
                        </span>
                    </div>
                </section>

                {/* ==================== 3. THE GRIND ==================== */}
                <section id="manifesto" className="w-full border-b border-graphite bg-carbon scroll-mt-16">
                    <div className="w-full px-4 sm:px-8 lg:px-12 py-12 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-16 items-center">
                        <div className="lg:col-span-6">
                            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-ash mb-4">01 — The Grind</p>
                            <h2 className="font-display font-bold uppercase text-[clamp(1.9rem,6.4vw,4.8rem)] leading-[0.94] sm:leading-[0.92] tracking-[-0.03em] text-optic">
                                Born From
                                <span className="block text-ash">The Grind.</span>
                            </h2>

                            <div className="mt-6 sm:mt-8 max-w-xl space-y-4 sm:space-y-5 text-[13px] sm:text-base leading-relaxed font-light text-ash">
                                <p>
                                    The name <span className="italic font-medium text-optic">Gohard</span> came from the grind — from
                                    days when nothing came easy, but giving up was never an option.
                                </p>
                                <p>
                                    It’s more than a word; <span className="italic text-optic">it’s a lifestyle.</span> It’s the
                                    mindset of those who wake up hungry, who chase greatness with everything they’ve got, who go
                                    hard for what they believe in.
                                </p>
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <div className="relative aspect-[4/5] sm:aspect-[16/12] lg:aspect-[4/5] overflow-hidden bg-charcoal border border-graphite">
                                <img
                                    src={grindImage}
                                    alt="The Grind"
                                    className="w-full h-full object-cover object-center grayscale contrast-125 transition-transform duration-[1400ms] hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-carbon/70 via-transparent to-transparent pointer-events-none" />
                            </div>
                        </div>
                    </div>
                </section>

                {/* ==================== 4. ENERGY & COMMUNITY ==================== */}
                <section className="relative w-full overflow-hidden border-b border-graphite bg-carbon py-14 sm:py-28">
                    <span
                        aria-hidden
                        className="pointer-events-none select-none absolute -right-4 top-1/2 -translate-y-1/2 font-display font-bold uppercase leading-none tracking-[-0.04em] text-[22vw] text-optic/[0.03]"
                    >
                        Energy
                    </span>

                    <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12">
                        <div className="max-w-5xl mx-auto text-center">
                            <Flame className="mx-auto w-6 h-6 text-optic" strokeWidth={1.5} />
                            <p className="mt-6 font-mono text-[10px] tracking-[0.22em] uppercase text-ash">
                                02 — Energy &amp; Community
                            </p>
                            <h2 className="mt-4 sm:mt-5 font-display font-bold uppercase text-[clamp(1.45rem,4.8vw,3.8rem)] leading-[1.06] sm:leading-[1.04] tracking-[-0.02em] text-optic">
                                “GOHARDREPUBLIC was born out of that same energy — a community for the bold, the real, and
                                the relentless.”
                            </h2>
                            <p className="mt-5 sm:mt-6 text-[13px] sm:text-base leading-relaxed text-ash font-light max-w-2xl mx-auto">
                                It’s where passion meets purpose, and where{' '}
                                <span className="font-medium uppercase tracking-[0.16em] text-xs sm:text-sm text-optic">
                                    hustle turns into legacy.
                                </span>
                            </p>
                        </div>

                        <div className="max-w-5xl mx-auto mt-10 sm:mt-14 grid grid-cols-3 md:grid-cols-3 gap-2 sm:gap-4">
                            {PILLARS.map((pillar) => (
                                <div
                                    key={pillar.numeral}
                                    className="flex flex-col items-center gap-3 sm:gap-4 border border-graphite bg-charcoal/60 px-3 py-6 sm:px-6 sm:py-12 text-center transition-colors duration-300 hover:border-optic hover:bg-charcoal"
                                >
                                    <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-ash">{pillar.numeral}</span>
                                    <h3 className="font-display font-bold uppercase text-sm sm:text-2xl tracking-tight text-optic">
                                        {pillar.label}
                                    </h3>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ==================== 5. REPRESENTATION ==================== */}
                <section className="w-full border-b border-graphite bg-charcoal/40">
                    <div className="w-full px-4 sm:px-8 lg:px-12 py-12 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16">
                        <div className="lg:col-span-6">
                            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-ash mb-4">
                                03 — Representation
                            </p>
                            <h2 className="font-display font-bold uppercase text-[clamp(1.9rem,6.2vw,4.6rem)] leading-[0.94] sm:leading-[0.92] tracking-[-0.03em] text-optic">
                                Wear The Struggle.
                                <span className="block text-ash">Own The Progress.</span>
                            </h2>
                        </div>

                        <div className="lg:col-span-6 flex flex-col justify-center gap-7 sm:gap-9">
                            <blockquote className="border-l border-optic pl-4 sm:pl-7">
                                <p className="font-display font-bold uppercase text-base sm:text-2xl leading-snug tracking-[-0.01em] text-optic">
                                    “This brand represents everyone who’s ever been doubted, counted out, or told they
                                    couldn’t make it — yet kept pushing anyway.”
                                </p>
                            </blockquote>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {[
                                    { icon: Shield, title: 'THE BADGE', body: 'We wear our struggle like a badge.' },
                                    { icon: Trophy, title: 'THE CROWN', body: 'and our progress like a crown.' },
                                ].map((item) => (
                                    <div
                                        key={item.title}
                                        className="border border-graphite bg-carbon/80 p-5 sm:p-7 transition-colors duration-300 hover:border-optic"
                                    >
                                        <item.icon className="w-6 h-6 text-optic" strokeWidth={1.5} />
                                        <p className="mt-6 font-mono text-[10px] tracking-[0.22em] uppercase text-optic">
                                            {item.title}
                                        </p>
                                        <p className="mt-2.5 text-sm leading-relaxed text-ash font-light">{item.body}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ==================== 6. FINAL MANIFESTO ==================== */}
                <section className="relative w-full overflow-hidden bg-carbon py-14 sm:py-28 border-b border-graphite">
                    <div className="absolute inset-0 film-grain" />

                    <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12">
                        <div className="text-center">
                            <Users className="mx-auto w-5 h-5 text-optic" strokeWidth={1.5} />
                            <p className="mt-5 font-mono text-[10px] tracking-[0.22em] uppercase text-ash">The Manifesto</p>
                            <h2 className="mt-4 sm:mt-5 font-syne font-extrabold uppercase text-optic text-[clamp(2rem,9.6vw,7.2rem)] leading-[0.88] sm:leading-[0.86] tracking-[-0.04em]">
                                Not Just
                                <br />
                                <span
                                    className="font-display font-bold tracking-[-0.03em]"
                                    style={{ WebkitTextStroke: '1.5px #FAFAFA', color: 'transparent' }}
                                >
                                    A Brand.
                                </span>
                            </h2>
                        </div>

                        <div className="mt-10 sm:mt-14 grid grid-cols-3 md:grid-cols-3 gap-2 sm:gap-4 max-w-5xl mx-auto">
                            {[
                                { numeral: 'I', label: 'It’s A Family.' },
                                { numeral: 'II', label: 'It’s A Statement.' },
                                { numeral: 'III', label: 'It’s GohardRepublic.' },
                            ].map((item) => (
                                <div
                                    key={item.numeral}
                                    className="flex flex-col items-center gap-2.5 sm:gap-4 border border-graphite bg-charcoal/60 px-2.5 py-6 sm:px-6 sm:py-10 text-center transition-colors duration-300 hover:border-optic"
                                >
                                    <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-ash">{item.numeral}</span>
                                    <h3 className="font-display font-bold uppercase text-[11px] sm:text-2xl tracking-tight text-optic leading-tight">
                                        {item.label}
                                    </h3>
                                </div>
                            ))}
                        </div>

                        <div className="relative mt-12 sm:mt-20 overflow-hidden border border-graphite px-4 sm:px-10 py-12 sm:py-24 text-center">
                            <div className="absolute inset-0 film-grain" />
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(250,250,250,0.08),transparent_65%)]" />
                            <h3 className="relative z-10 font-display font-bold uppercase text-[clamp(1.5rem,6.4vw,4.6rem)] leading-[0.98] sm:leading-[0.95] tracking-[-0.03em] text-optic">
                                Where We Go Hard
                                <br />
                                <span className="text-ash">Or We Don’t</span>
                                <br />
                                Go At All.
                            </h3>
                            <Link
                                to="/shop"
                                className="relative z-10 mt-7 sm:mt-9 inline-flex items-center gap-3 bg-optic text-carbon px-6 py-3 sm:px-7 sm:py-3.5 rounded-full font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-titanium transition-colors"
                            >
                                <span>Shop The Movement</span>
                                <span>→</span>
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            {/* ==================== SHARED ARCHIVE FOOTER ==================== */}
            <ArchiveFooter />

            {/* ==================== FLOATING SOCIAL OVERLAY ==================== */}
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
                    <div className="w-full max-w-4xl mx-auto px-4 sm:px-8 pt-12 pb-8 flex-1 overflow-y-auto">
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

                        <div className="h-[38vh] sm:h-[42vh] md:h-full photo-paper border-b md:border-b-0 md:border-r border-graphite overflow-hidden">
                            <img
                                src={productImage(quickView)}
                                alt={quickView.name}
                                className="w-full h-full object-contain photo-blend grayscale contrast-115"
                            />
                        </div>

                        <div className="p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
                            <div>
                                <div className="flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.16em] uppercase text-ash mb-2 pr-24">
                                    <span className="truncate">SKU-GHR-{quickView.id}00</span>
                                    <span className="shrink-0">
                                        {stockOf(quickView) > 0 ? `${stockOf(quickView)} In Stock` : 'Sold Out'}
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
                                    className="w-full bg-optic text-carbon py-4 rounded-full font-mono text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-titanium transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    {stockOf(quickView) > 0 ? 'Add To Bag' : 'Sold Out'}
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
                                    <Link
                                        to="/shop"
                                        onClick={() => setBagOpen(false)}
                                        className="mt-3 font-mono text-[10px] tracking-[0.16em] uppercase text-optic underline underline-offset-4"
                                    >
                                        Start Shopping
                                    </Link>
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

export default About;
