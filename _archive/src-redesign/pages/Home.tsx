import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Flame, Trophy, Zap } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { MOCK_PRODUCTS } from '@/data/products';
import { MARQUEE_ITEMS } from '@/config/site';
import type { Product } from '@/types';
import ProductCard from '@/components/product/ProductCard';
import Marquee from '@/components/ui/Marquee';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';
import { buttonClass } from '@/components/ui/Button';
import gohardBg from '@/assets/gohard.png';
import gohardMobileBg from '@/assets/gohard22.jpeg';
import image4 from '@/assets/image4.jpeg';

const Home: React.FC = () => {
    const [newArrivals, setNewArrivals] = useState<Product[]>(MOCK_PRODUCTS.slice(0, 4));
    const [loading, setLoading] = useState(true);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setLoaded(true), 80);
        const fetchLatestArrivals = async () => {
            try {
                const { data, error } = await supabase
                    .from('products')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .limit(4);

                if (error) throw error;
                if (data && data.length > 0) {
                    setNewArrivals(data);
                }
            } catch (err) {
                console.error('Error fetching latest arrivals:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchLatestArrivals();
        return () => clearTimeout(t);
    }, []);

    const rise = () =>
        `transform-gpu transition-all duration-[1100ms] ease-luxe ${
            loaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
        }`;

    return (
        <div className="bg-ink">
            {/* ── Hero ─────────────────────────────────────────────── */}
            <section className="relative flex min-h-[100svh] items-end overflow-hidden pb-16 pt-32 md:items-center md:pb-0 md:pt-28">
                <div className="absolute inset-0 z-0">
                    <picture>
                        <source media="(max-width: 767px)" srcSet={gohardMobileBg} />
                        <img src={gohardBg} alt="GOHARDREPUBLIC — Born from the grind" className="h-full w-full object-cover object-center opacity-70" />
                    </picture>
                    <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-ink/10" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/60" />
                </div>

                {/* Left gold hairline */}
                <div
                    className="absolute left-0 top-0 z-20 hidden h-full w-px md:block"
                    style={{ background: 'linear-gradient(to bottom, transparent, #d4af37 25%, #d4af37 75%, transparent)' }}
                />

                <div className="relative z-20 mx-auto grid w-full max-w-[1480px] grid-cols-1 items-center gap-14 px-5 md:px-10 lg:grid-cols-12">
                    {/* Left */}
                    <div className="lg:col-span-8">
                        <div className={`flex items-center gap-4 ${rise()}`} style={{ transitionDelay: '120ms' }}>
                            <span className="h-px w-10 bg-gold" />
                            <span className="eyebrow text-gold">GOHARDREPUBLIC — THE MOVEMENT</span>
                        </div>

                        <h1 className="mt-8 uppercase">
                            <span className={`block font-display text-[clamp(3.9rem,11vw,9.5rem)] leading-[0.84] tracking-[0.005em] text-paper ${rise()}`} style={{ transitionDelay: '200ms' }}>
                                BORN FROM
                            </span>
                            <span className={`block font-serif text-[clamp(3rem,8.6vw,7.6rem)] font-normal normal-case italic leading-[0.9] text-gold ${rise()}`} style={{ transitionDelay: '320ms' }}>
                                The Grind.
                            </span>
                            <span className={`mt-1 block font-display text-[clamp(2.6rem,9vw,8rem)] leading-[0.84] tracking-[0.005em] text-paper ${rise()}`} style={{ transitionDelay: '440ms' }}>
                                CHASE <span className="text-outline">GREATNESS.</span>
                            </span>
                        </h1>

                        <div className={`mt-9 max-w-xl border-l-2 border-gold pl-6 md:pl-8 ${rise()}`} style={{ transitionDelay: '600ms' }}>
                            <p className="font-serif text-xl italic leading-relaxed text-paper/80 md:text-2xl">
                                “The name Gohard came from the grind — from days when nothing came easy, but giving up was never an option. It’s more than a word; it’s a lifestyle.”
                            </p>
                        </div>

                        <div className={`mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 ${rise()}`} style={{ transitionDelay: '720ms' }}>
                            <Link to="/shop" className={buttonClass('primary', 'lg')}>
                                Shop Collection
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link to="/about" className={buttonClass('outline-light', 'lg')}>
                                Our Manifesto
                            </Link>
                        </div>
                    </div>

                    {/* Right — decorative */}
                    <div className={`hidden justify-end lg:col-span-4 lg:flex ${rise()}`} style={{ transitionDelay: '820ms' }}>
                        <div className="flex flex-col items-end gap-8 text-right">
                            <span aria-hidden className="select-none font-display text-[6.5rem] leading-[0.82] tracking-[0.02em] text-paper/[0.07]">
                                ELITE
                                <br />
                                ACTIVE
                            </span>
                            <div className="border border-gold/25 bg-ink/40 px-8 py-6 backdrop-blur-md">
                                <p className="font-mono text-[9px] uppercase tracking-[0.34em] text-gold">Standard Edition</p>
                                <p className="mt-2 font-serif text-3xl italic text-paper">No compromise.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom meta line */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden md:block">
                    <div className="mx-auto flex max-w-[1480px] items-center justify-between px-10 pb-7">
                        <span className="eyebrow text-paper/40">EST. 2026 — LAGOS / NGA</span>
                        <span className="flex items-center gap-3 eyebrow text-paper/40">
                            Scroll
                            <span className="h-px w-10 bg-paper/30" />
                        </span>
                    </div>
                </div>
            </section>

            {/* ── Marquee ticker ───────────────────────────────────── */}
            <div className="border-y border-ink/20 bg-gold text-ink">
                <Marquee
                    items={MARQUEE_ITEMS}
                    className="py-4"
                    itemClassName="font-display text-[13px] uppercase tracking-[0.34em] md:text-sm"
                />
            </div>

            {/* ── New Arrivals ─────────────────────────────────────── */}
            <section className="bg-bone py-20 text-ink md:py-28">
                <div className="mx-auto max-w-[1480px] px-5 md:px-10">
                    <Reveal>
                        <SectionHeading
                            index="02"
                            eyebrow="LATEST DROPS"
                            title="New Arrivals"
                            tone="light"
                            action={
                                <Link
                                    to="/shop"
                                    className="group inline-flex items-center gap-3 border-b border-ink/25 pb-1 font-mono text-[10px] uppercase tracking-[0.26em] text-ink transition-colors hover:border-ink"
                                >
                                    View All
                                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                                </Link>
                            }
                        />
                    </Reveal>

                    <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4 lg:gap-x-8">
                        {loading
                            ? Array.from({ length: 4 }).map((_, index) => (
                                  <div key={index} className="animate-pulse">
                                      <div className="skeleton aspect-[4/5] w-full" />
                                      <div className="skeleton mt-4 h-2.5 w-16" />
                                      <div className="skeleton mt-3 h-4 w-3/4" />
                                      <div className="skeleton mt-3 h-3 w-20" />
                                  </div>
                              ))
                            : newArrivals.map((product, index) => (
                                  <Reveal key={product.id} delay={index * 80}>
                                      <ProductCard product={product} />
                                  </Reveal>
                              ))}
                    </div>
                </div>
            </section>

            {/* ── The Family statement ─────────────────────────────── */}
            <section className="relative overflow-hidden border-y border-white/10 bg-ink py-24 text-center md:py-36">
                <span
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap font-display text-[26vw] leading-none text-white/[0.025]"
                >
                    REPUBLIC
                </span>
                <div className="relative z-10 mx-auto max-w-5xl px-5">
                    <Reveal>
                        <Flame className="mx-auto h-8 w-8 text-gold" strokeWidth={1.5} />
                        <h2 className="mt-8 font-display text-[clamp(2.3rem,6.4vw,5.6rem)] uppercase leading-[0.95] tracking-[0.01em] text-paper">
                            “THIS ISN’T JUST A BRAND.
                            <br />
                            IT’S A FAMILY.
                            <br />
                            IT’S A <span className="font-serif font-normal normal-case italic text-gold">STATEMENT.</span>”
                        </h2>
                        <p className="eyebrow mx-auto mt-10 max-w-2xl leading-[2] text-paper/50">
                            IT’S GOHARDREPUBLIC — WHERE WE GO HARD OR WE DON’T GO AT ALL
                        </p>
                    </Reveal>
                </div>
            </section>

            {/* ── Pillars ──────────────────────────────────────────── */}
            <section className="bg-paper py-20 text-ink md:py-32">
                <div className="mx-auto grid max-w-[1480px] grid-cols-1 items-center gap-16 px-5 md:px-10 lg:grid-cols-2 lg:gap-24">
                    <div>
                        <Reveal>
                            <span className="eyebrow text-gold-deep">03 — The Pillars</span>
                            <h2 className="mt-6 font-display text-[clamp(3rem,7vw,6.5rem)] uppercase leading-[0.86] tracking-[0.005em] text-ink">
                                PASSION
                                <br />
                                MEETS
                                <br />
                                <span className="font-serif font-normal normal-case italic text-gold-deep">Purpose.</span>
                            </h2>
                        </Reveal>

                        <div className="mt-12 border-t border-ink/15">
                            {[
                                {
                                    index: '01',
                                    icon: Zap,
                                    title: 'The Lifestyle',
                                    body: 'It’s the mindset of those who wake up hungry and chase greatness with everything they’ve got.',
                                },
                                {
                                    index: '02',
                                    icon: Trophy,
                                    title: 'The Progress',
                                    body: 'We wear our struggle like a badge, and our progress like a crown. Keep pushing anyway.',
                                },
                            ].map((pillar, idx) => (
                                <Reveal key={pillar.title} delay={idx * 100}>
                                    <div className="group grid grid-cols-[auto_1fr] gap-6 border-b border-ink/15 py-8">
                                        <div className="flex h-11 w-11 items-center justify-center border border-ink/15 text-ink transition-colors duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
                                            <pillar.icon className="h-5 w-5" strokeWidth={1.75} />
                                        </div>
                                        <div>
                                            <div className="flex items-baseline gap-3">
                                                <span className="font-mono text-[10px] tracking-[0.3em] text-gold-deep">{pillar.index}</span>
                                                <h4 className="font-display text-2xl uppercase tracking-wide text-ink">{pillar.title}</h4>
                                            </div>
                                            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-ink/60">{pillar.body}</p>
                                        </div>
                                    </div>
                                </Reveal>
                            ))}
                        </div>

                        <Reveal delay={150}>
                            <Link to="/about" className={`${buttonClass('ink', 'lg')} mt-10`}>
                                Join The Movement
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Reveal>
                    </div>

                    <Reveal delay={120} className="relative">
                        <div className="relative aspect-[4/5] overflow-hidden bg-bone-deep">
                            <img
                                src={image4}
                                alt="GOHARDREPUBLIC brand narrative"
                                className="h-full w-full object-cover grayscale transition-transform duration-[1400ms] ease-luxe hover:scale-[1.04]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
                        </div>
                        <div className="absolute -bottom-6 left-4 border-4 border-paper bg-gold px-7 py-5 md:-left-8 md:px-10 md:py-7">
                            <span className="font-display text-6xl uppercase italic leading-none tracking-tight text-ink md:text-8xl">GRIND</span>
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* ── Closing CTA ──────────────────────────────────────── */}
            <section className="relative overflow-hidden bg-ink py-24 md:py-32">
                <div className="mx-auto max-w-[1480px] px-5 md:px-10">
                    <Reveal>
                        <div className="flex flex-col gap-10 border-t border-white/15 pt-10 lg:flex-row lg:items-end lg:justify-between">
                            <h2 className="font-display text-[clamp(3rem,8.5vw,8rem)] uppercase leading-[0.85] tracking-[0.005em] text-paper">
                                GO HARD OR
                                <br />
                                <span className="text-outline-gold">DON’T GO AT ALL.</span>
                            </h2>
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <Link to="/shop" className={buttonClass('primary', 'lg')}>
                                    Shop Collection
                                    <ArrowUpRight className="h-4 w-4" />
                                </Link>
                                <Link to="/about" className={buttonClass('outline-light', 'lg')}>
                                    Our Manifesto
                                </Link>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>
        </div>
    );
};

export default Home;
