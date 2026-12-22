import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, X, ArrowUpRight } from 'lucide-react';
import { NAV_ITEMS, SITE, MARQUEE_ITEMS } from '@/config/site';
import logo from '@/assets/logo.png';
import { useCart } from '@/context/CartContext';

const Navbar: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { totalItems, setIsCartOpen } = useCart();
    const location = useLocation();
    const isHome = location.pathname === '/';
    const transparent = isHome && !scrolled && !isOpen;

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        setIsOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        if (!isOpen) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false);
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener('keydown', onKey);
        };
    }, [isOpen]);

    return (
        <>
            <header className="fixed inset-x-0 top-0 z-50">
                {/* Announcement strip */}
                <div
                    className={`overflow-hidden bg-gold text-ink transition-[max-height,opacity] duration-500 ease-luxe ${
                        !scrolled && !isOpen ? 'max-h-9 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                >
                    <div className="mx-auto flex h-9 max-w-[1480px] items-center justify-between gap-6 px-5 font-mono text-[9px] font-medium uppercase tracking-[0.3em] md:px-10">
                        <span className="truncate">{MARQUEE_ITEMS[0]}</span>
                        <span className="hidden shrink-0 sm:block">{SITE.sector} — {SITE.established}</span>
                        <span className="hidden shrink-0 lg:block">{SITE.tagline}</span>
                    </div>
                </div>

                {/* Main bar */}
                <div
                    className={`border-b transition-all duration-500 ease-luxe ${
                        transparent
                            ? 'border-transparent bg-transparent'
                            : 'border-white/10 bg-ink/85 backdrop-blur-xl'
                    }`}
                >
                    <div className="mx-auto flex h-16 max-w-[1480px] items-center justify-between px-5 md:h-[76px] md:px-10">
                        {/* Brand */}
                        <Link to="/" className="group flex items-center gap-3" aria-label="GOHARDREPUBLIC — Home">
                            <img src={logo} alt="" className="h-8 w-auto invert transition-transform duration-500 group-hover:scale-105 md:h-9" />
                            <span className="hidden font-display text-[15px] uppercase leading-none tracking-[0.2em] text-paper sm:block">
                                GOHARD<span className="text-gold">REPUBLIC</span>
                            </span>
                        </Link>

                        {/* Desktop navigation */}
                        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-10 md:flex" aria-label="Primary">
                            {NAV_ITEMS.map((item) => (
                                <NavLink
                                    key={item.href}
                                    to={item.href}
                                    className={({ isActive }) =>
                                        `link-line font-mono text-[11px] font-medium uppercase tracking-[0.26em] transition-colors duration-300 ${
                                            isActive ? 'text-gold' : 'text-paper/75 hover:text-paper'
                                        }`
                                    }
                                >
                                    {item.label}
                                </NavLink>
                            ))}
                        </nav>

                        {/* Actions */}
                        <div className="flex items-center gap-2 md:gap-3">
                            <button
                                type="button"
                                onClick={() => setIsCartOpen(true)}
                                className="group relative flex h-11 items-center gap-2.5 border border-white/15 px-3.5 text-paper transition-colors duration-300 hover:border-gold hover:text-gold"
                                aria-label={`Open shopping bag, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
                            >
                                <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
                                <span className="hidden font-mono text-[10px] uppercase tracking-[0.22em] sm:block">Bag</span>
                                <span className="flex h-5 min-w-5 items-center justify-center bg-gold px-1 font-mono text-[10px] font-semibold text-ink">
                                    {totalItems}
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setIsOpen(true)}
                                className="flex h-11 w-11 items-center justify-center border border-white/15 text-paper transition-colors duration-300 hover:border-gold hover:text-gold md:hidden"
                                aria-label="Open menu"
                                aria-expanded={isOpen}
                            >
                                <Menu className="h-5 w-5" strokeWidth={1.75} />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Full-screen mobile menu */}
            <div
                className={`fixed inset-0 z-[70] bg-ink transition-all duration-500 ease-luxe md:hidden ${
                    isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
                }`}
                aria-hidden={!isOpen}
            >
                <div className="flex h-16 items-center justify-between px-5">
                    <Link to="/" className="flex items-center gap-3" onClick={() => setIsOpen(false)}>
                        <img src={logo} alt="" className="h-8 w-auto invert" />
                        <span className="font-display text-sm uppercase tracking-[0.2em] text-paper">
                            GOHARD<span className="text-gold">REPUBLIC</span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        className="flex h-11 w-11 items-center justify-center border border-white/15 text-paper"
                        aria-label="Close menu"
                    >
                        <X className="h-5 w-5" strokeWidth={1.75} />
                    </button>
                </div>

                <nav className="mt-10 flex flex-col px-5" aria-label="Mobile">
                    {NAV_ITEMS.map((item, index) => (
                        <NavLink
                            key={item.href}
                            to={item.href}
                            onClick={() => setIsOpen(false)}
                            style={{ transitionDelay: `${80 + index * 60}ms` }}
                            className={({ isActive }) =>
                                `flex items-baseline justify-between border-b border-white/10 py-6 transition-all duration-500 ease-luxe ${
                                    isOpen ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                                } ${isActive ? 'text-gold' : 'text-paper'}`
                            }
                        >
                            <span className="font-display text-[13vw] uppercase leading-[0.9] tracking-tight">{item.label}</span>
                            <span className="font-mono text-[10px] tracking-[0.3em] text-white/40">0{index + 1}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="absolute inset-x-0 bottom-0 px-5 pb-8">
                    <Link
                        to="/shop"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-between bg-gold px-6 py-5 text-ink"
                    >
                        <span className="font-display text-lg uppercase tracking-wide">Shop Collection</span>
                        <ArrowUpRight className="h-5 w-5" />
                    </Link>
                    <div className="mt-5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.28em] text-white/40">
                        <span>{SITE.sector}</span>
                        <span>{SITE.established}</span>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Navbar;
