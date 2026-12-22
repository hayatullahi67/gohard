type Variant = 'primary' | 'ink' | 'outline-light' | 'outline-ink' | 'ghost-light' | 'ghost-ink';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, string> = {
    primary: 'bg-gold text-ink hover:bg-paper hover:text-ink border border-gold',
    ink: 'bg-ink text-paper hover:bg-gold hover:text-ink border border-ink',
    'outline-light': 'border border-white/25 text-paper hover:border-gold hover:text-gold bg-transparent',
    'outline-ink': 'border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-paper bg-transparent',
    'ghost-light': 'border border-transparent text-white/70 hover:text-gold bg-transparent',
    'ghost-ink': 'border border-transparent text-ink/60 hover:text-ink bg-transparent',
};

const SIZES: Record<Size, string> = {
    sm: 'px-4 py-2.5 text-[10px]',
    md: 'px-6 py-3.5 text-[11px]',
    lg: 'px-8 py-4 text-[11px]',
};

/** Shared class recipe for all site CTAs. */
export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', block = false, extra = '') =>
    `inline-flex items-center justify-center gap-3 font-sans font-semibold uppercase tracking-[0.22em] transition-all duration-300 ease-luxe disabled:cursor-not-allowed disabled:opacity-45 ${VARIANTS[variant]} ${SIZES[size]} ${
        block ? 'w-full' : ''
    } ${extra}`;
