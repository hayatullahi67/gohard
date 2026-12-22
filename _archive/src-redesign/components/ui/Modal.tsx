import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    children: React.ReactNode;
    /** Panel width classes, e.g. "max-w-2xl" */
    widthClass?: string;
    /** Light theme for the close button / backdrop */
    closeLabel?: string;
    className?: string;
}

/**
 * Base modal: locks page scroll, closes on Escape / backdrop click.
 * Keeps visuals light so each admin / receipt dialog can style its own panel.
 */
const Modal: React.FC<ModalProps> = ({ open, onClose, children, widthClass = 'max-w-2xl', closeLabel = 'Close dialog', className = '' }) => {
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [open, onClose]);

    if (!open) return null;

    return createPortal(
        <div className={`fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 ${className}`} role="dialog" aria-modal="true">
            <button
                type="button"
                aria-label={closeLabel}
                onClick={onClose}
                className="absolute inset-0 cursor-default bg-ink/80 backdrop-blur-md animate-fade-in"
            />
            <div className={`relative w-full ${widthClass} animate-scale-in`}>{children}</div>
        </div>,
        document.body,
    );
};

export const ModalClose: React.FC<{ onClick: () => void; className?: string; label?: string }> = ({
    onClick,
    className = '',
    label = 'Close',
}) => (
    <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className={`flex h-10 w-10 items-center justify-center border transition-colors duration-300 ${className}`}
    >
        <X className="h-4 w-4" />
    </button>
);

export default Modal;
