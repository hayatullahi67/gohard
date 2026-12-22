import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Download, Eye, MessageSquare, Minus, Plus, ReceiptText, Trash2, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { supabase } from '@/lib/supabase';
import PaystackPayment from '@/components/payment/PaystackPayment';
import { downloadReceiptPdf, type ReceiptOrder } from '@/lib/receipt';
import ReceiptPreviewModal from '@/components/receipt/ReceiptPreviewModal';
import { controlClass, labelClass } from '@/components/ui/Field';

const STEPS = ['Bag', 'Shipping', 'Payment', 'Receipt'];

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
        email: '',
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

    const activeStep = receiptOrder ? 3 : isPaymentReady ? 2 : showCheckout ? 1 : 0;

    const handleCheckout = async (reference: any) => {
        setLoading(true);

        try {
            // 1. Create the order in Supabase
            const { data: orderData, error: orderError } = await supabase
                .from('orders')
                .insert([
                    {
                        customer_name: formData.fullName,
                        email: formData.email,
                        phone: formData.phone,
                        whatsapp: formData.whatsapp,
                        address: formData.address,
                        state: formData.state,
                        total_amount: totalPrice,
                        status: 'Pending',
                        items: cart,
                    },
                ])
                .select();

            if (orderError) throw orderError;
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
                ...(orderData?.[0] || {}),
                payment_reference: reference?.reference || reference?.trxref || reference?.transaction,
            };

            // 2. Reduce stock for each item in Supabase
            for (const item of cart) {
                const { data: product, error: fetchError } = await supabase
                    .from('products')
                    .select('stock_quantity')
                    .eq('id', item.id)
                    .single();

                if (fetchError) {
                    console.error(`Fetch stock error for ${item.name}:`, fetchError);
                    continue;
                }

                const currentStock = product?.stock_quantity || 0;
                const newStock = Math.max(0, currentStock - item.quantity);

                const { error: updateError } = await supabase
                    .from('products')
                    .update({ stock_quantity: newStock })
                    .eq('id', item.id);

                if (updateError) console.error(`Update stock error for ${item.name}:`, updateError);
            }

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

    const field = (key: keyof typeof formData) => ({
        value: formData[key],
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setFormData({ ...formData, [key]: e.target.value }),
    });

    return (
        <div className="fixed inset-0 z-[80] flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
            <button
                type="button"
                aria-label="Close bag"
                onClick={() => setIsCartOpen(false)}
                className="absolute inset-0 cursor-default bg-ink/70 backdrop-blur-sm animate-fade-in"
            />

            <aside className="relative flex h-full w-full max-w-[480px] animate-slide-in-right flex-col bg-paper text-ink shadow-2xl">
                {/* Header */}
                <div className="border-b border-ink/10 px-6 pb-5 pt-6 md:px-8">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-3xl uppercase leading-none tracking-wide">
                            Your Arsenal <span className="font-mono text-xs tracking-normal text-clay">({cart.length})</span>
                        </h2>
                        <button
                            type="button"
                            onClick={() => setIsCartOpen(false)}
                            aria-label="Close bag"
                            className="flex h-10 w-10 items-center justify-center border border-ink/15 text-ink/60 transition-colors hover:border-ink hover:text-ink"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Step indicator */}
                    <ol className="mt-6 grid grid-cols-4 gap-2">
                        {STEPS.map((step, index) => (
                            <li key={step} className="space-y-2">
                                <span
                                    className={`block h-[2px] w-full transition-colors duration-500 ${
                                        index <= activeStep ? 'bg-gold' : 'bg-ink/10'
                                    }`}
                                />
                                <span
                                    className={`block font-mono text-[8px] uppercase tracking-[0.18em] ${
                                        index === activeStep ? 'text-ink' : index < activeStep ? 'text-gold-deep' : 'text-ink/55'
                                    }`}
                                >
                                    0{index + 1} {step}
                                </span>
                            </li>
                        ))}
                    </ol>
                </div>

                {/* Body */}
                <div className="no-scrollbar flex-1 overflow-y-auto px-6 py-6 md:px-8">
                    {receiptOrder ? (
                        <div className="flex h-full flex-col items-center justify-center space-y-6 text-center animate-fade-up">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-gold/50 bg-gold/15">
                                <ReceiptText className="h-8 w-8 text-gold-deep" strokeWidth={1.5} />
                            </div>
                            <div>
                                <p className="eyebrow text-gold-deep">Payment Confirmed</p>
                                <h3 className="mt-3 font-display text-4xl uppercase leading-none tracking-wide">Receipt Ready</h3>
                                <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-ink/55">
                                    Your GOHARDREPUBLIC receipt has been generated. Print it or download a copy for your records.
                                </p>
                            </div>
                            <div className="w-full space-y-3">
                                <button
                                    type="button"
                                    onClick={() => setPreviewOrder(receiptOrder)}
                                    className="flex w-full items-center justify-center gap-2 bg-ink py-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-paper transition-colors hover:bg-gold hover:text-ink"
                                >
                                    <Eye className="h-4 w-4" /> View PDF Receipt
                                </button>
                                <button
                                    type="button"
                                    onClick={() => downloadReceiptPdf(receiptOrder, 'customer')}
                                    className="flex w-full items-center justify-center gap-2 border border-ink/20 py-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-ink transition-colors hover:border-ink"
                                >
                                    <Download className="h-4 w-4" /> Download PDF
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setReceiptOrder(null);
                                        setIsCartOpen(false);
                                    }}
                                    className="w-full py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-clay transition-colors hover:text-ink"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    ) : !showCheckout ? (
                        cart.length === 0 ? (
                            <div className="flex h-full flex-col items-center justify-center space-y-5 text-center">
                                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-ink/10 bg-bone">
                                    <Trash2 className="h-6 w-6 text-ink/30" strokeWidth={1.5} />
                                </div>
                                <p className="font-serif text-xl italic text-ink/60">Your cart is empty.</p>
                                <button
                                    type="button"
                                    onClick={() => setIsCartOpen(false)}
                                    className="link-line font-mono text-[10px] uppercase tracking-[0.26em] text-gold-deep"
                                >
                                    Start Shopping
                                </button>
                            </div>
                        ) : (
                            <ul className="divide-y divide-ink/10">
                                {cart.map((item) => (
                                    <li key={item.id} className="flex gap-4 py-5 first:pt-0">
                                        <div className="h-24 w-20 shrink-0 overflow-hidden bg-bone-deep">
                                            <img
                                                src={item.image_url || item.image}
                                                alt={item.name}
                                                className="product-blend h-full w-full object-contain p-0.5"
                                            />
                                        </div>
                                        <div className="flex flex-1 flex-col justify-between py-0.5">
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-clay">{item.category}</p>
                                                    <h4 className="mt-1 font-display text-lg uppercase leading-none tracking-wide">{item.name}</h4>
                                                    <p className="mt-2 text-sm font-medium text-ink/60">₦{item.price.toLocaleString()}</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeFromCart(item.id)}
                                                    aria-label={`Remove ${item.name}`}
                                                    className="text-ink/35 transition-colors hover:text-danger"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>

                                            <div className="mt-3 flex items-center justify-between">
                                                <div className="flex items-center border border-ink/15">
                                                    <button
                                                        type="button"
                                                        aria-label="Decrease quantity"
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        className="flex h-8 w-8 items-center justify-center text-ink/60 transition-colors hover:text-ink"
                                                    >
                                                        <Minus className="h-3 w-3" />
                                                    </button>
                                                    <span className="w-8 text-center font-mono text-xs">{item.quantity}</span>
                                                    <button
                                                        type="button"
                                                        aria-label="Increase quantity"
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="flex h-8 w-8 items-center justify-center text-ink/60 transition-colors hover:text-ink"
                                                    >
                                                        <Plus className="h-3 w-3" />
                                                    </button>
                                                </div>
                                                <span className="font-display text-lg tracking-wide">
                                                    ₦{(item.price * item.quantity).toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )
                    ) : !isPaymentReady ? (
                        <form id="checkout-form" onSubmit={handleFormSubmit} className="space-y-4 animate-fade-up">
                            <div className="mb-2">
                                <p className="eyebrow text-gold-deep">Step 02 — Shipping</p>
                                <h3 className="mt-2 font-display text-3xl uppercase leading-none tracking-wide">Shipping Intel</h3>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="fullName" className={labelClass}>
                                    Full Name
                                </label>
                                <input
                                    id="fullName"
                                    required
                                    type="text"
                                    placeholder="ENTER FULL NAME"
                                    className={`${controlClass} uppercase`}
                                    {...field('fullName')}
                                />
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="address" className={labelClass}>
                                    Delivery Address
                                </label>
                                <textarea
                                    id="address"
                                    required
                                    placeholder="STREET NAME, APARTMENT, ETC."
                                    className={`${controlClass} h-24 resize-none uppercase`}
                                    {...field('address')}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label htmlFor="state" className={labelClass}>
                                        State / Region
                                    </label>
                                    <input
                                        id="state"
                                        required
                                        type="text"
                                        placeholder="LAGOS"
                                        className={`${controlClass} uppercase`}
                                        {...field('state')}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="phone" className={labelClass}>
                                        Phone
                                    </label>
                                    <input
                                        id="phone"
                                        required
                                        type="tel"
                                        placeholder="+234..."
                                        className={`${controlClass} uppercase`}
                                        {...field('phone')}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="email" className={labelClass}>
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    required
                                    type="email"
                                    placeholder="GOHARD@EXAMPLE.COM"
                                    className={`${controlClass} uppercase`}
                                    {...field('email')}
                                />
                            </div>

                            <div className="space-y-2 border-t border-ink/10 pt-5">
                                <h3 className="flex items-center gap-2 pb-1 font-mono text-[10px] uppercase tracking-[0.24em] text-ink/70">
                                    <MessageSquare className="h-4 w-4 text-[#25D366]" /> WhatsApp Contact
                                </h3>
                                <input
                                    required
                                    type="tel"
                                    aria-label="Active WhatsApp number"
                                    placeholder="ACTIVE WHATSAPP NUMBER"
                                    className={`${controlClass} uppercase`}
                                    {...field('whatsapp')}
                                />
                                <p className="text-[11px] leading-relaxed text-clay">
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

                {/* Footer */}
                <div className="border-t border-ink/10 bg-paper px-6 py-5 md:px-8">
                    <div className="flex items-center justify-between">
                        <span className="eyebrow text-clay">Total Loadout</span>
                        <span className="font-display text-3xl tracking-wide">₦{totalPrice.toLocaleString()}</span>
                    </div>

                    {cart.length > 0 && !isPaymentReady && !receiptOrder && (
                        <button
                            type="button"
                            disabled={loading}
                            onClick={() =>
                                showCheckout
                                    ? (document.getElementById('checkout-form') as HTMLFormElement | null)?.requestSubmit()
                                    : setShowCheckout(true)
                            }
                            className="mt-4 flex w-full items-center justify-center gap-3 bg-ink py-4 text-[11px] font-semibold uppercase tracking-[0.26em] text-paper transition-colors duration-300 hover:bg-gold hover:text-ink disabled:opacity-50"
                        >
                            {loading ? (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper" />
                            ) : (
                                <>
                                    {showCheckout ? 'Confirm Assignment' : 'Proceed to Checkout'}
                                    <ArrowRight className="h-4 w-4" />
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
                            className="mt-3 flex w-full items-center justify-center gap-2 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-clay transition-colors hover:text-ink"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Back to Cart
                        </button>
                    )}
                </div>

                <ReceiptPreviewModal order={previewOrder} audience="customer" onClose={() => setPreviewOrder(null)} />
            </aside>
        </div>
    );
};

export default CartDrawer;
