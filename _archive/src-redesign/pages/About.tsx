import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Shield, Target, Trophy, Users } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';
import Reveal from '@/components/ui/Reveal';
import { SITE } from '@/config/site';
import heroTexture from '@/assets/gohard2.png';
import grindImage from '@/assets/image2.jpeg';

const PILLARS = [
    { numeral: 'I', label: 'THE BOLD' },
    { numeral: 'II', label: 'THE REAL' },
    { numeral: 'III', label: 'THE RELENTLESS' },
];

const About: React.FC = () => {
    return (
        <div className="min-h-screen bg-ink text-paper">
            {/* ── Hero / Masthead ─────────────────────────────────── */}
            <section className="relative flex min-h-[100svh] items-center overflow-hidden pb-24 pt-32 md:pb-0">
                <div className="absolute inset-0 z-0">
                    <img
                        src={heroTexture}
                        alt=""
                        aria-hidden
                        className="h-full w-full scale-105 object-cover opacity-[0.16] grayscale"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/50" />
                </div>

                <div
                    className="absolute left-0 top-0 z-10 hidden h-full w-px md:block"
                    style={{ background: 'linear-gradient(to bottom, transparent, #d4af37 30%, #d4af37 70%, transparent)' }}
                />

                <div className="relative z-10 mx-auto grid w-full max-w-[1480px] grid-cols-1 items-center gap-14 px-5 md:px-10 lg:grid-cols-12">
                    <div className="animate-fade-up lg:col-span-8">
                        <div className="flex items-center gap-4">
                            <span className="h-px w-10 bg-gold" />
                            <span className="eyebrow text-gold">Established in Grit</span>
                        </div>

                        <h1 className="mt-8 uppercase">
                            <span className="block font-display text-[clamp(4.5rem,14vw,11rem)] leading-[0.82] tracking-[0.01em] text-paper">
                                GOHARD
                            </span>
                            <span className="block font-serif text-[clamp(3.4rem,10vw,8.4rem)] font-normal normal-case italic leading-[0.88] text-gold">
                                Republic
                            </span>
                        </h1>

                        <div className="mt-9 max-w-lg border-l-2 border-gold pl-6 md:pl-8">
                            <p className="font-serif text-xl italic leading-relaxed text-paper/75 md:text-2xl">
                                “Excellence is not an act, but a habit.
                                <br />
                                Hone your discipline.
                                <br />
                                Own the result.”
                            </p>
                        </div>

                        <div className="mt-10 flex items-center gap-8">
                            <div>
                                <p className="eyebrow text-gold">Timeline</p>
                                <p className="mt-1.5 font-display text-2xl uppercase tracking-wide text-paper">{SITE.established}</p>
                            </div>
                            <div className="h-10 w-px bg-white/15" />
                            <div>
                                <p className="eyebrow text-gold">Sector</p>
                                <p className="mt-1.5 font-display text-2xl uppercase tracking-wide text-paper">{SITE.sector}</p>
                            </div>
                        </div>
                    </div>

                    {/* Right — decorative */}
                    <div className="hidden justify-end lg:col-span-4 lg:flex">
                        <div className="flex flex-col items-end gap-8 text-right">
                            <span aria-hidden className="select-none font-display text-[5.6rem] leading-[0.84] text-paper/[0.06]">
                                ELITE
                                <br />
                                ACTIVE
                            </span>
                            <div className="border border-gold/20 bg-ink/40 px-8 py-6 backdrop-blur-md">
                                <p className="eyebrow text-gold">The Standard</p>
                                <p className="mt-2 font-serif text-3xl italic text-paper">No compromise.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scroll cue */}
                <a
                    href="#manifesto"
                    className="group absolute bottom-8 left-5 z-10 hidden items-center gap-4 md:left-10 md:flex"
                >
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
                    <span className="h-px w-12 bg-gold/40 transition-all duration-500 group-hover:w-20 group-hover:bg-gold" />
                    <span className="eyebrow text-gold/70 transition-colors group-hover:text-gold">Scroll to Manifesto</span>
                </a>

                <p className="absolute bottom-8 right-5 z-10 text-[9px] uppercase tracking-[0.3em] text-white/25 md:right-10">
                    GoHard Republic © 2026
                </p>
            </section>

            {/* ── 01 The Grind ─────────────────────────────────────── */}
            <section id="manifesto" className="scroll-mt-24 bg-bone py-20 text-ink md:py-32">
                <div className="mx-auto grid max-w-[1480px] grid-cols-1 items-center gap-14 px-5 md:px-10 lg:grid-cols-12 lg:gap-20">
                    <div className="order-2 lg:order-1 lg:col-span-6">
                        <Reveal>
                            <div className="flex items-center gap-4">
                                <span className="font-mono text-[10px] tracking-[0.3em] text-gold-deep">01</span>
                                <span className="h-px w-8 bg-ink/25" />
                                <span className="eyebrow text-ink/55">The Grind</span>
                            </div>
                            <h2 className="mt-6 font-display text-[clamp(2.9rem,6.5vw,5.9rem)] uppercase leading-[0.88] tracking-[0.005em] text-ink">
                                BORN FROM
                                <br />
                                <span className="font-serif font-normal normal-case italic text-gold-deep">the grind.</span>
                            </h2>
                        </Reveal>

                        <div className="mt-9 space-y-6 text-base leading-relaxed text-ink/65 md:text-lg">
                            <Reveal delay={80}>
                                <p>
                                    The name <span className="font-semibold italic text-ink">Gohard</span> came from the grind — from days when nothing came easy, but giving up was never an option.
                                </p>
                            </Reveal>
                            <Reveal delay={160}>
                                <p>
                                    It’s more than a word; <span className="italic text-ink">it’s a lifestyle.</span> It’s the mindset of those who wake up hungry, who chase greatness with everything they’ve got, who go hard for what they believe in.
                                </p>
                            </Reveal>
                        </div>
                    </div>

                    <Reveal delay={120} className="order-1 lg:order-2 lg:col-span-6">
                        <div className="relative aspect-[4/5] overflow-hidden bg-bone-deep">
                            <img
                                src={grindImage}
                                alt="The Grind"
                                className="h-full w-full object-cover grayscale contrast-125 transition-transform duration-[1400ms] ease-luxe hover:scale-[1.04]"
                            />
                            <div className="absolute inset-0 bg-gold/10 mix-blend-overlay" />
                            <span className="absolute bottom-5 left-5 border border-white/25 bg-ink/60 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.28em] text-paper backdrop-blur">
                                Grind — Est. 2026
                            </span>
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* ── 02 Energy & Community ────────────────────────────── */}
            <section className="relative overflow-hidden border-y border-white/10 bg-ink py-24 md:py-36">
                <span
                    aria-hidden
                    className="pointer-events-none absolute -right-10 top-1/2 -translate-y-1/2 select-none font-display text-[24vw] uppercase leading-none text-gold/[0.045]"
                >
                    ENERGY
                </span>

                <div className="relative z-10 mx-auto max-w-5xl px-5 text-center">
                    <Reveal>
                        <div className="flex items-center justify-center gap-4">
                            <span className="font-mono text-[10px] tracking-[0.3em] text-gold">02</span>
                            <span className="h-px w-8 bg-white/25" />
                            <span className="eyebrow text-white/55">Energy &amp; Community</span>
                        </div>

                        <Flame className="mx-auto mt-10 h-8 w-8 text-gold" strokeWidth={1.5} />

                        <h2 className="mt-8 font-display text-[clamp(2rem,5vw,4.4rem)] uppercase leading-[1.02] tracking-[0.01em] text-paper">
                            “GOHARDREPUBLIC was born out of that same energy — a community for the bold, the real, and the relentless.”
                        </h2>

                        <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-paper/60 md:text-xl">
                            It’s where passion meets purpose, and where{' '}
                            <span className="font-semibold uppercase tracking-[0.18em] text-gold">hustle turns into legacy.</span>
                        </p>
                    </Reveal>

                    <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-3">
                        {PILLARS.map((pillar, index) => (
                            <Reveal key={pillar.numeral} delay={index * 100}>
                                <div className="group flex flex-col items-center gap-4 border border-white/10 bg-white/[0.02] px-8 py-12 transition-colors duration-500 hover:border-gold/50 hover:bg-gold/[0.04]">
                                    <span className="font-serif text-2xl italic text-gold">{pillar.numeral}</span>
                                    <h4 className="font-display text-2xl uppercase tracking-wide text-paper">{pillar.label}</h4>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── 03 Representation ────────────────────────────────── */}
            <section className="bg-paper py-20 text-ink md:py-32">
                <div className="mx-auto grid max-w-[1480px] grid-cols-1 gap-14 px-5 md:px-10 lg:grid-cols-12 lg:gap-20">
                    <div className="lg:col-span-6">
                        <Reveal>
                            <div className="flex items-center gap-4">
                                <span className="font-mono text-[10px] tracking-[0.3em] text-gold-deep">03</span>
                                <span className="h-px w-8 bg-ink/25" />
                                <span className="eyebrow text-ink/55">Representation</span>
                            </div>
                            <h2 className="mt-6 font-display text-[clamp(2.9rem,6.6vw,6rem)] uppercase leading-[0.87] tracking-[0.005em] text-ink">
                                WEAR THE
                                <br />
                                <span className="font-serif font-normal normal-case italic text-gold-deep">struggle.</span>
                                <br />
                                OWN THE
                                <br />
                                <span className="font-serif font-normal normal-case italic text-gold-deep">progress.</span>
                            </h2>
                        </Reveal>
                    </div>

                    <div className="flex flex-col justify-center gap-10 lg:col-span-6">
                        <Reveal delay={100}>
                            <p className="border-l-4 border-gold pl-6 font-display text-2xl uppercase leading-tight tracking-[0.01em] text-ink md:text-3xl">
                                “This brand represents everyone who’s ever been doubted, counted out, or told they couldn’t make it — yet kept pushing anyway.”
                            </p>
                        </Reveal>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {[
                                { icon: Shield, title: 'THE BADGE', body: 'We wear our struggle like a badge.' },
                                { icon: Trophy, title: 'THE CROWN', body: 'and our progress like a crown.' },
                            ].map((item, index) => (
                                <Reveal key={item.title} delay={160 + index * 80}>
                                    <div className="h-full border border-ink/12 bg-paper p-7 transition-colors duration-500 hover:border-ink/40">
                                        <item.icon className="h-7 w-7 text-gold-deep" strokeWidth={1.5} />
                                        <p className="eyebrow mt-6 text-ink">{item.title}</p>
                                        <p className="mt-2.5 text-sm leading-relaxed text-ink/55">{item.body}</p>
                                    </div>
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── 04 Final manifesto ───────────────────────────────── */}
            <section className="relative overflow-hidden bg-ink py-24 md:py-36">
                <div className="mx-auto max-w-[1480px] px-5 md:px-10">
                    <Reveal className="text-center">
                        <div className="flex items-center justify-center gap-5">
                            <span className="h-px w-12 bg-white/15" />
                            <Users className="h-5 w-5 text-gold" strokeWidth={1.5} />
                            <span className="h-px w-12 bg-white/15" />
                        </div>
                        <h2 className="mt-8 font-display text-[clamp(3rem,9vw,8.4rem)] uppercase leading-[0.86] tracking-[0.005em] text-paper">
                            NOT JUST
                            <br />
                            <span className="text-outline-gold">A BRAND.</span>
                        </h2>
                    </Reveal>

                    <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
                        {[
                            { numeral: 'I', label: 'IT’S A FAMILY.', italic: false },
                            { numeral: 'II', label: 'IT’S A STATEMENT.', italic: false },
                            { numeral: 'III', label: 'IT’S GOHARDREPUBLIC.', italic: true },
                        ].map((item, index) => (
                            <Reveal key={item.numeral} delay={index * 100}>
                                <div className="flex h-full flex-col items-center gap-5 border border-white/10 bg-white/[0.02] px-6 py-10 text-center">
                                    <span className="font-serif text-2xl italic text-gold">{item.numeral}</span>
                                    <h3
                                        className={`font-display text-2xl uppercase tracking-wide text-paper md:text-3xl ${
                                            item.italic ? 'italic' : ''
                                        }`}
                                    >
                                        {item.label}
                                    </h3>
                                </div>
                            </Reveal>
                        ))}
                    </div>

                    <Reveal delay={120}>
                        <div className="relative mt-20 overflow-hidden border border-gold/20 px-6 py-16 text-center md:px-16 md:py-24">
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.12),transparent_65%)]" />
                            <h4 className="relative z-10 font-display text-[clamp(2.2rem,5.6vw,5rem)] uppercase leading-[0.95] tracking-[0.01em] text-paper">
                                WHERE WE GO HARD
                                <br />
                                <span className="font-serif font-normal normal-case italic text-gold">or we don’t</span>
                                <br />
                                GO AT ALL.
                            </h4>
                            <Link to="/shop" className={`${buttonClass('primary', 'lg')} relative z-10 mt-10`}>
                                SHOP THE MOVEMENT
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </Reveal>
                </div>
            </section>
        </div>
    );
};

export default About;
