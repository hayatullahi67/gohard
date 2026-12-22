import React from 'react';

interface MarqueeProps {
    items: string[];
    className?: string;
    itemClassName?: string;
    separatorClassName?: string;
}

const Marquee: React.FC<MarqueeProps> = ({ items, className = '', itemClassName = '', separatorClassName = '' }) => {
    return (
        <div className={`overflow-hidden whitespace-nowrap ${className}`}>
            <div className="flex w-max animate-marquee">
                {[0, 1].map((copy) => (
                    <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
                        {items.map((item, index) => (
                            <span key={`${copy}-${index}`} className={`flex shrink-0 items-center ${itemClassName}`}>
                                {item}
                                <span className={`mx-8 inline-block text-[0.55em] leading-none opacity-60 ${separatorClassName}`}>
                                    ✦
                                </span>
                            </span>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Marquee;
