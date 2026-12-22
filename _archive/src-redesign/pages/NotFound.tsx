import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';

const NotFound: React.FC = () => {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-ink px-5 text-center text-paper">
            <p className="eyebrow text-gold">Error 404</p>
            <h1 className="mt-6 font-display text-[clamp(4rem,14vw,11rem)] uppercase leading-[0.82] tracking-[0.01em]">
                LOST THE
                <br />
                <span className="font-serif font-normal normal-case italic text-gold">grind?</span>
            </h1>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-paper/55">
                The page you’re looking for doesn’t exist. Head back to the collection and keep pushing.
            </p>
            <Link to="/" className={`${buttonClass('primary', 'lg')} mt-10`}>
                <ArrowLeft className="h-4 w-4" />
                Back Home
            </Link>
        </div>
    );
};

export default NotFound;
