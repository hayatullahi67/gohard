import React from 'react';

/** Shared form control styling — light (paper) surfaces. */
export const labelClass = 'block font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-clay';
export const controlClass =
    'w-full border border-ink/15 bg-paper px-3.5 py-3 text-[13px] font-medium text-ink placeholder:text-ink/30 transition-colors duration-200 focus:border-ink focus:outline-none disabled:opacity-50';

export const Field: React.FC<{
    label: string;
    htmlFor?: string;
    hint?: string;
    children: React.ReactNode;
    className?: string;
}> = ({ label, htmlFor, hint, children, className = '' }) => (
    <div className={`space-y-2 ${className}`}>
        <label htmlFor={htmlFor} className={labelClass}>
            {label}
        </label>
        {children}
        {hint && <p className="text-[11px] leading-relaxed text-clay/90">{hint}</p>}
    </div>
);

export const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className = '', ...rest }) => (
    <input className={`${controlClass} ${className}`} {...rest} />
);

export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className = '', ...rest }) => (
    <textarea className={`${controlClass} resize-none ${className}`} {...rest} />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className = '', children, ...rest }) => (
    <select className={`${controlClass} appearance-none ${className}`} {...rest}>
        {children}
    </select>
);
