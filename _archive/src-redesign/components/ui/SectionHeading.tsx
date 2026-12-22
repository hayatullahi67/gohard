import React from 'react';

interface SectionHeadingProps {
    index?: string;
    eyebrow: string;
    title: React.ReactNode;
    description?: React.ReactNode;
    tone?: 'light' | 'dark';
    align?: 'left' | 'center';
    className?: string;
    action?: React.ReactNode;
}

/** Editorial section header: indexed eyebrow + display title. */
const SectionHeading: React.FC<SectionHeadingProps> = ({
    index,
    eyebrow,
    title,
    description,
    tone = 'dark',
    align = 'left',
    className = '',
    action,
}) => {
    const isLight = tone === 'light';
    return (
        <div
            className={`flex flex-col gap-6 ${
                align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'
            } ${className}`}
        >
            <div className={`max-w-3xl ${align === 'center' ? 'mx-auto' : ''}`}>
                <div className={`flex items-center gap-4 ${align === 'center' ? 'justify-center' : ''}`}>
                    {index && (
                        <span className={`font-mono text-[10px] tracking-[0.3em] ${isLight ? 'text-gold-deep' : 'text-gold'}`}>
                            {index}
                        </span>
                    )}
                    <span className={`h-px w-8 ${isLight ? 'bg-ink/25' : 'bg-white/25'}`} />
                    <span className={`eyebrow ${isLight ? 'text-ink/55' : 'text-white/55'}`}>{eyebrow}</span>
                </div>
                <h2
                    className={`mt-5 font-display text-[clamp(2.6rem,6vw,5rem)] uppercase leading-[0.92] tracking-[0.01em] ${
                        isLight ? 'text-ink' : 'text-paper'
                    }`}
                >
                    {title}
                </h2>
                {description && (
                    <p className={`mt-5 max-w-xl text-sm leading-relaxed ${isLight ? 'text-ink/60' : 'text-white/55'}`}>
                        {description}
                    </p>
                )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
};

export default SectionHeading;
