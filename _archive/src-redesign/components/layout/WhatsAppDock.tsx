import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { SITE } from '@/config/site';

/**
 * Compact contact dock.
 * Stays out of the way until the visitor has scrolled past the hero, tucks away while
 * scrolling down, and sits bottom-left so it never covers "add to bag" controls.
 */
const WhatsAppDock: React.FC = () => {
    const [open, setOpen] = useState(false);
    const [visible, setVisible] = useState(false);
    const lastY = useRef(0);

    useEffect(() => {
        lastY.current = window.scrollY;
        let idleTimer: number | undefined;

        const onScroll = () => {
            const y = window.scrollY;
            const goingDown = y > lastY.current + 4;
            lastY.current = y;

            if (y < 420) {
                setVisible(false);
                setOpen(false);
                return;
            }
            if (goingDown) {
                setVisible(false);
                setOpen(false);
            } else {
                window.clearTimeout(idleTimer);
                idleTimer = window.setTimeout(() => setVisible(true), 180);
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.clearTimeout(idleTimer);
        };
    }, []);

    const whatsappUrl = `https://wa.me/${SITE.whatsapp.replace('+', '')}?text=${encodeURIComponent('Hello! I would like to make an inquiry.')}`;

    const links = [
        {
            label: 'WhatsApp',
            href: whatsappUrl,
            className: 'bg-[#25D366] text-white',
            icon: <MessageCircle className="h-4 w-4" />,
        },
        {
            label: 'TikTok',
            href: SITE.tiktok,
            className: 'bg-ink text-white border border-white/15',
            icon: (
                <svg className="h-4 w-4" viewBox="0 0 256 256" aria-hidden>
                    <path
                        fill="currentColor"
                        d="M184 92a52.06 52.06 0 0 1-36-14.53V170a58 58 0 1 1-46-56.74V144a26 26 0 1 0 20 25.2V48h26.15A52 52 0 0 0 184 92Z"
                    />
                </svg>
            ),
        },
        {
            label: 'Snapchat',
            href: SITE.snapchat,
            className: 'bg-[#FFFC00] text-ink',
            icon: (
                <svg className="h-4 w-4" viewBox="0 0 256 256" aria-hidden>
                    <path
                        fill="currentColor"
                        d="M128 24c-27.6 0-50 22.4-50 50v31.7c0 6.2-5.1 11.3-11.3 11.3H56a8 8 0 0 0-2.2 15.7c10.2 2.9 19.1 10.2 19.1 20.3 0 6.5-4.6 12.4-12.1 15.4l-12.2 4.9a8 8 0 0 0 1.6 15.2l13.8 2.7c7.3 1.4 13.3 6.3 16 13.2l3.5 9.1a8 8 0 0 0 7.5 5.1h10.2c7.2 0 14.2 2.6 19.6 7.4l6.8 6a8 8 0 0 0 10.6 0l6.8-6c5.4-4.8 12.4-7.4 19.6-7.4h10.2a8 8 0 0 0 7.5-5.1l3.5-9.1c2.7-6.9 8.7-11.8 16-13.2l13.8-2.7a8 8 0 0 0 1.6-15.2l-12.2-4.9c-7.5-3-12.1-8.9-12.1-15.4 0-10.1 8.9-17.4 19.1-20.3A8 8 0 0 0 200 117h-10.7c-6.2 0-11.3-5.1-11.3-11.3V74c0-27.6-22.4-50-50-50Z"
                    />
                </svg>
            ),
        },
    ];

    return (
        <div
            className={`fixed bottom-5 left-5 z-40 flex flex-col items-start gap-3 transition-opacity duration-500 ease-luxe md:bottom-7 md:left-7 ${
                visible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
            }`}
            aria-hidden={!visible}
        >
            {links.map((link, index) => (
                <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${link.label}`}
                    tabIndex={open && visible ? 0 : -1}
                    style={{ transitionDelay: `${open ? index * 45 : 0}ms` }}
                    className={`flex items-center gap-3 rounded-full py-2 pl-2 pr-4 shadow-xl shadow-black/25 transition-all duration-300 ease-luxe ${
                        link.className
                    } ${open ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none translate-y-3 scale-95 opacity-0'}`}
                >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/10">{link.icon}</span>
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.2em]">{link.label}</span>
                </a>
            ))}

            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-label={open ? 'Close contact menu' : 'Open contact menu'}
                tabIndex={visible ? 0 : -1}
                className={`flex h-12 w-12 items-center justify-center rounded-full bg-gold text-ink shadow-xl shadow-black/30 ring-1 ring-black/10 transition-all duration-500 ease-luxe hover:scale-105 active:scale-95 ${
                    visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                }`}
            >
                {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
            </button>
        </div>
    );
};

export default WhatsAppDock;
