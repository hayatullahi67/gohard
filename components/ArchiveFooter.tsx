import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

const WHATSAPP_NUMBER = '2348069372600';
const TIKTOK_URL = 'https://www.tiktok.com/@gohardrepublic';
const SNAPCHAT_URL = 'https://snapchat.com/t/oKbuEh5Y';

/** Shared footer for the Archive pages (Home, Shop, About). */
const ArchiveFooter: React.FC = () => {
    return (
        <footer className="w-full bg-carbon text-optic border-t border-graphite">
            <div className="w-full px-4 sm:px-8 lg:px-12 py-10 sm:py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10">
                <div className="lg:col-span-5 space-y-5">
                    <div className="flex items-center gap-3">
                        <img src={logo} alt="GOHARDREPUBLIC" className="h-9 w-auto invert" />
                        <span className="font-display font-bold text-base tracking-[0.18em] uppercase">
                            REPUBLIC
                        </span>
                    </div>
                    <p className="text-sm text-ash max-w-sm leading-relaxed">
                        “GOHARDREPUBLIC — where we go hard or we don’t go at all. We wear our struggle like a badge, and
                        our progress like a crown.”
                    </p>
                    <div className="flex items-center gap-4 pt-1 font-mono text-[11px] tracking-[0.14em] uppercase text-ash">
                        <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="hover:text-optic transition-colors">
                            WhatsApp
                        </a>
                        <span>/</span>
                        <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" className="hover:text-optic transition-colors">
                            TikTok
                        </a>
                        <span>/</span>
                        <a href={SNAPCHAT_URL} target="_blank" rel="noopener noreferrer" className="hover:text-optic transition-colors">
                            Snapchat
                        </a>
                    </div>
                </div>

                <div className="lg:col-span-3 space-y-3 font-mono text-[11px] tracking-[0.16em] uppercase">
                    <p className="text-ash text-[10px] mb-4">Navigation</p>
                    <Link to="/" className="block text-titanium hover:text-optic transition-colors">
                        Home
                    </Link>
                    <Link to="/shop" className="block text-titanium hover:text-optic transition-colors">
                        Shop
                    </Link>
                    <Link to="/about" className="block text-titanium hover:text-optic transition-colors">
                        About
                    </Link>
                </div>

                <div className="lg:col-span-4 space-y-3 font-mono text-[11px] tracking-[0.16em] uppercase">
                    <p className="text-ash text-[10px] mb-4">The Movement</p>
                    <p className="text-titanium leading-relaxed font-light normal-case tracking-normal text-sm">
                        Born from the grind. Built for the bold, the real, and the relentless.
                    </p>
                </div>
            </div>

            <div className="w-full px-4 sm:px-8 lg:px-12 py-5 border-t border-graphite flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-2 text-center font-mono text-[9px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.16em] uppercase text-ash">
                <span>© 2026 GOHARDREPUBLIC. ALL RIGHTS RESERVED.</span>
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:gap-6">
                    <a href="#privacy" onClick={(event) => event.preventDefault()} className="hover:text-optic transition-colors">
                        Privacy Policy
                    </a>
                    <a href="#terms" onClick={(event) => event.preventDefault()} className="hover:text-optic transition-colors">
                        Terms of Service
                    </a>
                </div>
            </div>
        </footer>
    );
};

export default ArchiveFooter;
