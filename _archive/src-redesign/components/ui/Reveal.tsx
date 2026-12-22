import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
    children: React.ReactNode;
    className?: string;
    /** Stagger delay in ms */
    delay?: number;
    as?: 'div' | 'section' | 'span' | 'li' | 'article' | 'header' | 'figure';
}

const Reveal: React.FC<RevealProps> = ({ children, className = '', delay = 0, as = 'div' }) => {
    const ref = useRef<HTMLElement | null>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        if (typeof IntersectionObserver === 'undefined') {
            setVisible(true);
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setVisible(true);
                        observer.disconnect();
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    const Tag = as as React.ElementType;

    return (
        <Tag
            ref={ref as React.Ref<never>}
            style={{ transitionDelay: `${delay}ms` }}
            className={`transition-all duration-[1100ms] ease-luxe will-change-transform ${
                visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            } ${className}`}
        >
            {children}
        </Tag>
    );
};

export default Reveal;
