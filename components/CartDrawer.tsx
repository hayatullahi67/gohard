import React, { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { ArrowLeft, ArrowRight, Download, Eye, MessageSquare, Minus, Plus, ReceiptText, Trash2, User, X } from 'lucide-react';
import { createOrder } from '../lib/api';
import PaystackPayment from './PaystackPayment';
import { downloadReceiptPdf, ReceiptOrder } from '../lib/receipt';
import ReceiptPreviewModal from './ReceiptPreviewModal';

const labelClass = 'block font-mono text-[10px] tracking-[0.18em] uppercase text-ash';
const inputClass =
    'w-full bg-charcoal border border-graphite px-4 py-3 font-mono text-xs uppercase tracking-[0.04em] text-optic placeholder:text-ash/40 focus:border-optic outline-none transition-colors';

const CartDrawer: React.FC = () => {
    const { cart, removeFromCart, updateQuantity, totalPrice, isCartOpen, setIsCartOpen, clearCart } = useCart();
    const [showCheckout, setShowCheckout] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        fullName: '',
        address: '',
        state: '',
        phone: '',
        whatsapp: '',
        email: ''
    });
    const [isPaymentReady, setIsPaymentReady] = useState(false);
    const [receiptOrder, setReceiptOrder] = useState<ReceiptOrder | null>(null);
    const [previewOrder, setPreviewOrder] = useState<ReceiptOrder | null>(null);

    useEffect(() => {
        if (!isCartOpen) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setIsCartOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener('keydown', onKey);
        };
    }, [isCartOpen, setIsCartOpen]);

    if (!isCartOpen) return null;

    const handleCheckout = async (reference: any) => {
        setLoading(true);

        try {
            // 1. Create the order in Neon Postgres (via /api/orders)
            const orderRecord = await createOrder({
                customer_name: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                whatsapp: formData.whatsapp,
                address: formData.address,
                state: formData.state,
                total_amount: totalPrice,
                status: 'Pending',
                items: cart,
            });

            const createdOrder = {
                customer_name: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                whatsapp: formData.whatsapp,
                address: formData.address,
                state: formData.state,
                total_amount: totalPrice,
                status: 'Paid',
                items: cart,
                created_at: new Date().toISOString(),
                ...(orderRecord || {}),
                payment_reference: reference?.reference || reference?.trxref || reference?.transaction,
            };

            // 2. Stock is reduced server-side inside POST /api/orders (same request as the order insert).

            setReceiptOrder(createdOrder);
            clearCart();
            setShowCheckout(false);
            setIsPaymentReady(false);
        } catch (error: any) {
            console.error('Checkout error details:', error);
            const errorMessage = error?.message || 'Unknown database error';
            const errorCode = error?.code || 'NO_CODE';
            alert(`DATABASE ERROR: ${errorMessage} (Code: ${errorCode}). Reference: ${reference?.reference}`);
        } finally {
            setLoading(false);
        }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsPaymentReady(true);
    };

    return (
        <div className="fixed inset-0 z-50 flex justify-end font-body antialiased">
            {/* Backdrop */}
            <button
                type="button"
                aria-label="Close bag"
                className="absolute inset-0 bg-black/75 backdrop-blur-sm"
                onClick={() => setIsCartOpen(false)}
            />

            {/* Drawer */}
            <aside className="relative w-full max-w-md bg-carbon border-l border-graphite shadow-2xl flex flex-col h-full animate-slide-in text-optic">
                {/* Header */}
                <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-graphite flex justify-between items-center">
                    <h2 className="font-display font-bold text-xl uppercase tracking-tight text-optic flex items-baseline gap-2">
                        Your Arsenal <span className="font-mono text-xs font-normal text-ash">({cart.length})</span>
                    </h2>
                    <button
                        type="button"
                        onClick={() => setIsCartOpen(false)}
                        className="font-mono text-[11px] tracking-[0.16em] uppercase text-ash hover:text-optic transition-colors flex items-center gap-2"
                    >
                        Close <X className="w-3.5 h-3.5" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 sm:py-6">
                    {receiptOrder ? (
                        <div className="h-full flex flex-col items-center justify-center text-center gap-7 animate-fade-in">
                            <div className="w-20 h-20 border border-graphite bg-charcoal flex items-center justify-center rounded-full">
                                <ReceiptText className="w-8 h-8 text-optic" strokeWidth={1.5} />
                            </div>
                            <div>
                                <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-ash mb-3">Payment Confirmed</p>
                                <h3 className="font-display font-bold text-2xl sm:text-3xl uppercase tracking-tight text-optic">Receipt Ready</h3>
                                <p className="mt-3 text-xs leading-relaxed text-ash font-light">
                                    Your GOHARDREPUBLIC receipt has been generated. Print it or download a copy for your records.
                                </p>
                            </div>
                            <div className="w-full space-y-3">
                                <button
                                    type="button"
                                    onClick={() => setPreviewOrder(receiptOrder)}
                                    className="w-full bg-optic text-carbon py-4 rounded-full font-mono text-[11px] font-medium uppercase tracking-[0.2em] hover:bg-titanium transition-colors flex items-center justify-center gap-2"
                                >
                                    <Eye className="w-4 h-4" />
                                    View PDF Receipt
                                </button>
                                <button
                                    type="button"
                                    onClick={() => downloadReceiptPdf(receiptOrder, 'customer')}
                                    className="w-full border border-graphite text-optic py-4 rounded-full font-mono text-[11px] uppercase tracking-[0.2em] hover:border-optic transition-colors flex items-center justify-center gap-2"
                                >
                                    <Download className="w-4 h-4" />
                                    Download PDF
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setReceiptOrder(null);
                                        setIsCartOpen(false);
                                    }}
                                    className="w-full text-ash font-mono text-[10px] uppercase tracking-[0.2em] hover:text-optic transition-colors py-2"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    ) : !showCheckout ? (
                        cart.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center gap-4">
                                <div className="w-16 h-16 border border-graphite bg-charcoal rounded-full flex items-center justify-center">
                                    <Trash2 className="w-6 h-6 text-ash" strokeWidth={1.5} />
                                </div>
                                <p className="font-display text-lg uppercase text-ash">Your cart is empty.</p>
                                <button
                                    type="button"
                                    onClick={() => setIsCartOpen(false)}
                                    className="font-mono text-[10px] tracking-[0.2em] uppercase text-optic underline underline-offset-4 hover:text-titanium"
                                >
                                    Start Shopping
                                </button>
                            </div>
                        ) : (
                            <div className="divide-y divide-graphite">
                                {cart.map((item) => (
                                    <div key={item.id} className="flex gap-4 py-5 first:pt-0">
                                        <div className="w-20 h-24 photo-paper border border-graphite shrink-0 overflow-hidden">
                                            <img
                                                src={item.image_url || item.image}
                                                alt={item.name}
                                                className="w-full h-full object-contain photo-blend grayscale"
                                            />
                                        </div>
                                        <div className="flex-1 flex flex-col justify-between py-0.5 min-w-0">
                                            <div>
                                                <div className="flex items-start justify-between gap-2">
                                                    <h4 className="font-display text-sm uppercase tracking-tight text-optic leading-snug">{item.name}</h4>
                                                    <button
                                                        type="button"
                                                        aria-label={`Remove ${item.name}`}
                                                        onClick={() => removeFromCart(item.id)}
                                                        className="text-ash hover:text-optic transition-colors"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                                <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-ash mt-1.5">
                                                    {item.category} — ₦{item.price.toLocaleString()}
                                                </p>
                                            </div>

                                            <div className="flex items-center justify-between pt-3">
                                                <div className="flex items-center border border-graphite font-mono text-xs">
                                                    <button
                                                        type="button"
                                                        aria-label="Decrease quantity"
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        className="px-2.5 py-1.5 hover:bg-charcoal transition-colors"
                                                    >
                                                        <Minus className="w-3 h-3" />
                                                    </button>
                                                    <span className="px-3 py-1.5">{item.quantity}</span>
                                                    <button
                                                        type="button"
                                                        aria-label="Increase quantity"
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="px-2.5 py-1.5 hover:bg-charcoal transition-colors"
                                                    >
                                                        <Plus className="w-3 h-3" />
                                                    </button>
                                                </div>
                                                <span className="font-mono text-xs text-titanium">
                                                    ₦{(item.price * item.quantity).toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    ) : !isPaymentReady ? (
                        <form id="checkout-form" onSubmit={handleFormSubmit} className="space-y-6 text-optic animate-fade-up">
                            <div>
                                <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-ash">02 — Shipping</p>
                                <h3 className="mt-2 font-display font-bold text-xl sm:text-2xl uppercase tracking-tight text-optic flex items-center gap-2.5">
                                    <User className="w-4 h-4 text-ash" strokeWidth={1.5} /> Shipping Intel
                                </h3>
                            </div>

                            <div className="space-y-2">
                                <label className={labelClass} htmlFor="cart-fullname">Full Name</label>
                                <input
                                    id="cart-fullname"
                                    required
                                    type="text"
                                    placeholder="ENTER FULL NAME"
                                    className={inputClass}
                                    value={formData.fullName}
                                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className={labelClass} htmlFor="cart-address">Delivery Address</label>
                                <textarea
                                    id="cart-address"
                                    required
                                    placeholder="STREET NAME, APARTMENT, ETC."
                                    className={`${inputClass} h-24 resize-none`}
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className={labelClass} htmlFor="cart-state">State / Region</label>
                                    <input
                                        id="cart-state"
                                        required
                                        type="text"
                                        placeholder="LAGOS"
                                        className={inputClass}
                                        value={formData.state}
                                        onChange={e => setFormData({ ...formData, state: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className={labelClass} htmlFor="cart-phone">Phone</label>
                                    <input
                                        id="cart-phone"
                                        required
                                        type="tel"
                                        placeholder="+234..."
                                        className={inputClass}
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className={labelClass} htmlFor="cart-email">Email Address</label>
                                <input
                                    id="cart-email"
                                    required
                                    type="email"
                                    placeholder="GOHARD@EXAMPLE.COM"
                                    className={inputClass}
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2 border-t border-graphite pt-5">
                                <label className={`${labelClass} flex items-center gap-2 text-titanium`} htmlFor="cart-whatsapp">
                                    <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" /> WhatsApp Contact
                                </label>
                                <input
                                    id="cart-whatsapp"
                                    required
                                    type="tel"
                                    placeholder="ACTIVE WHATSAPP NUMBER"
                                    className={inputClass}
                                    value={formData.whatsapp}
                                    onChange={e => setFormData({ ...formData, whatsapp: e.target.value })}
                                />
                                <p className="text-[11px] leading-relaxed text-ash font-light">
                                    We&apos;ll contact you here to finalize payment and delivery.
                                </p>
                            </div>
                        </form>
                    ) : (
                        <PaystackPayment
                            email={formData.email}
                            amount={totalPrice}
                            onSuccess={handleCheckout}
                            onClose={() => setIsPaymentReady(false)}
                        />
                    )}
                </div>

                <ReceiptPreviewModal
                    order={previewOrder}
                    audience="customer"
                    onClose={() => setPreviewOrder(null)}
                />

                {/* Footer */}
                <div className="p-5 sm:p-6 border-t border-graphite bg-charcoal space-y-4">
                    <div className="flex justify-between items-center">
                        <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-ash">Total Loadout</span>
                        <span className="font-display font-bold text-xl tracking-tight text-optic">₦{totalPrice.toLocaleString()}</span>
                    </div>

                    {cart.length > 0 && !isPaymentReady && !receiptOrder && (
                        <button
                            type="button"
                            disabled={loading}
                            onClick={() => showCheckout ? (document.getElementById('checkout-form') as HTMLFormElement).requestSubmit() : setShowCheckout(true)}
                            className="w-full bg-optic text-carbon py-4 rounded-full font-mono text-[11px] font-medium uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-titanium transition-colors disabled:opacity-40"
                        >
                            {loading ? (
                                <span className="animate-spin rounded-full h-4 w-4 border-2 border-carbon/30 border-t-carbon" />
                            ) : (
                                <>
                                    {showCheckout ? 'Confirm Assignment' : 'Proceed to Checkout'}
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    )}

                    {showCheckout && !receiptOrder && (
                        <button
                            type="button"
                            onClick={() => {
                                setShowCheckout(false);
                                setIsPaymentReady(false);
                            }}
                            className="w-full text-ash font-mono text-[10px] uppercase tracking-[0.2em] hover:text-optic transition-colors flex items-center justify-center gap-2"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" /> Back to Cart
                        </button>
                    )}
                </div>
            </aside>
        </div>
    );
};

export default CartDrawer;
