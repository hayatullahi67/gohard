import React, { useState } from 'react';
import { PaystackButton } from 'react-paystack';
import { Building2, CheckCircle2, CreditCard } from 'lucide-react';

interface PaystackPaymentProps {
    email: string;
    amount: number;
    onSuccess: (reference: any) => void;
    onClose: () => void;
}

const PaystackPayment: React.FC<PaystackPaymentProps> = ({ email, amount, onSuccess, onClose }) => {
    const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || 'pk_test_xxxxxxxxxxxxxxxxx';
    const [selectedMethod, setSelectedMethod] = useState<'card' | 'transfer' | null>(null);

    const cardProps = {
        email,
        amount: amount * 100,
        publicKey,
        text: 'Pay with Card',
        currency: 'NGN',
        channels: ['card'],
        onSuccess,
        onClose,
    };

    const transferProps = {
        email,
        amount: amount * 100,
        publicKey,
        text: 'Pay via Bank Transfer',
        currency: 'NGN',
        channels: ['bank_transfer', 'bank'],
        onSuccess,
        onClose,
    };

    const payButtonClass =
        'w-full bg-ink hover:bg-gold hover:text-ink text-paper text-[11px] font-semibold uppercase tracking-[0.26em] py-4 transition-colors duration-300 flex items-center justify-center cursor-pointer disabled:opacity-40';

    return (
        <div className="animate-fade-up">
            <div className="mb-6">
                <p className="eyebrow text-gold-deep">Step 03 — Payment</p>
                <h2 className="mt-2 font-display text-3xl uppercase leading-none tracking-wide text-ink">Complete Payment</h2>
                <p className="mt-2 text-sm text-ink/55">
                    Amount: <span className="font-semibold text-ink">₦{amount.toLocaleString()}</span>
                </p>
            </div>

            <p className="eyebrow mb-3 text-clay">Choose Payment Method</p>

            <div className="mb-6 grid grid-cols-2 gap-3">
                <button
                    type="button"
                    onClick={() => setSelectedMethod('transfer')}
                    className={`flex flex-col items-center gap-2 border px-3 py-5 transition-colors duration-300 ${
                        selectedMethod === 'transfer'
                            ? 'border-ink bg-ink text-paper'
                            : 'border-ink/15 text-ink/60 hover:border-ink/40'
                    }`}
                >
                    <Building2 className="h-5 w-5" strokeWidth={1.5} />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">Bank Transfer</span>
                    {selectedMethod === 'transfer' && (
                        <span className="bg-gold px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.18em] text-ink">Recommended</span>
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => setSelectedMethod('card')}
                    className={`flex flex-col items-center gap-2 border px-3 py-5 transition-colors duration-300 ${
                        selectedMethod === 'card'
                            ? 'border-ink bg-ink text-paper'
                            : 'border-ink/15 text-ink/60 hover:border-ink/40'
                    }`}
                >
                    <CreditCard className="h-5 w-5" strokeWidth={1.5} />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">Debit Card</span>
                </button>
            </div>

            {selectedMethod === 'transfer' && (
                <div className="mb-5 border-l-2 border-gold bg-gold/10 p-4">
                    <p className="text-xs leading-relaxed text-ink/70">
                        Paystack will show you a <strong className="font-semibold text-ink">dedicated bank account</strong> to transfer to. Supports{' '}
                        <strong className="font-semibold text-ink">PalmPay, Opay, GTBank, Access, UBA</strong> and all Nigerian banks.
                    </p>
                </div>
            )}

            {selectedMethod === 'card' && (
                <div className="mb-5 border-l-2 border-gold bg-gold/10 p-4">
                    <p className="text-xs leading-relaxed text-ink/70">
                        Pay securely with your <strong className="font-semibold text-ink">Visa, Mastercard</strong> or any Nigerian debit card via
                        Paystack&apos;s encrypted checkout.
                    </p>
                </div>
            )}

            {selectedMethod ? (
                amount < 100 ? (
                    <div className="border border-ink/15 bg-bone px-4 py-4 text-center font-mono text-[10px] uppercase tracking-[0.16em] leading-relaxed text-ink/70">
                        Paystack requires a minimum of ₦100 for Live Transactions.
                        <br />
                        Please increase your cart total.
                    </div>
                ) : selectedMethod === 'transfer' ? (
                    <PaystackButton {...transferProps} className={payButtonClass} />
                ) : (
                    <PaystackButton {...cardProps} className={payButtonClass} />
                )
            ) : (
                <div className="border border-dashed border-ink/20 px-4 py-4 text-center font-mono text-[10px] uppercase tracking-[0.24em] text-ink/40">
                    Select a Method Above
                </div>
            )}

            <div className="mt-5 flex items-center justify-center gap-6">
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-clay">
                    <CheckCircle2 className="h-3.5 w-3.5 text-gold-deep" /> Secured by Paystack
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-clay">
                    <CheckCircle2 className="h-3.5 w-3.5 text-gold-deep" /> Instant Verification
                </span>
            </div>
        </div>
    );
};

export default PaystackPayment;
