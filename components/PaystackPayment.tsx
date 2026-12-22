import React, { useState } from "react";
import { PaystackButton } from "react-paystack";
import { CheckCircle2, Building2, CreditCard } from "lucide-react";

interface PaystackPaymentProps {
    email: string;
    amount: number;
    onSuccess: (reference: any) => void;
    onClose: () => void;
}

const PaystackPayment: React.FC<PaystackPaymentProps> = ({ email, amount, onSuccess, onClose }) => {
    const publicKey = (import.meta as any).env.VITE_PAYSTACK_PUBLIC_KEY || "pk_test_xxxxxxxxxxxxxxxxx";
    const [selectedMethod, setSelectedMethod] = useState<"card" | "transfer" | null>(null);

    const cardProps = {
        email,
        amount: amount * 100,
        publicKey,
        text: "Pay with Card",
        currency: "NGN",
        channels: ["card"],
        onSuccess,
        onClose,
    };

    const transferProps = {
        email,
        amount: amount * 100,
        publicKey,
        text: "Pay via Bank Transfer",
        currency: "NGN",
        channels: ["bank_transfer", "bank"],
        onSuccess,
        onClose,
    };

    const payButtonClass =
        "w-full py-4 rounded-full bg-optic hover:bg-titanium text-carbon text-[11px] font-mono font-medium tracking-[0.22em] uppercase transition-colors cursor-pointer";

    return (
        <div className="animate-fade-up">
            {/* Header */}
            <div className="mb-6">
                <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-ash">03 — Payment</p>
                <h2 className="mt-2 font-display font-bold text-xl sm:text-2xl uppercase tracking-tight text-optic">
                    Complete Payment
                </h2>
                <p className="mt-2 font-mono text-xs text-ash">
                    Amount: <span className="text-optic font-medium">₦{amount.toLocaleString()}</span>
                </p>
            </div>

            {/* Method Selector Label */}
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-ash mb-3">
                Choose Payment Method
            </p>

            {/* Method Tabs */}
            <div className="grid grid-cols-2 gap-3 mb-5">
                <button
                    type="button"
                    onClick={() => setSelectedMethod("transfer")}
                    className={`flex flex-col items-center gap-2 py-4 px-3 border transition-colors ${
                        selectedMethod === "transfer"
                            ? "border-optic bg-optic/10"
                            : "border-graphite bg-charcoal hover:border-optic/60"
                    }`}
                >
                    <Building2 className={`w-5 h-5 ${selectedMethod === "transfer" ? "text-optic" : "text-ash"}`} strokeWidth={1.5} />
                    <span className={`font-mono text-[10px] tracking-[0.14em] uppercase ${selectedMethod === "transfer" ? "text-optic" : "text-ash"}`}>
                        Bank Transfer
                    </span>
                    {selectedMethod === "transfer" && (
                        <span className="bg-optic text-carbon text-[8px] font-mono font-medium tracking-[0.16em] px-2 py-0.5 uppercase">
                            Recommended
                        </span>
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => setSelectedMethod("card")}
                    className={`flex flex-col items-center gap-2 py-4 px-3 border transition-colors ${
                        selectedMethod === "card"
                            ? "border-optic bg-optic/10"
                            : "border-graphite bg-charcoal hover:border-optic/60"
                    }`}
                >
                    <CreditCard className={`w-5 h-5 ${selectedMethod === "card" ? "text-optic" : "text-ash"}`} strokeWidth={1.5} />
                    <span className={`font-mono text-[10px] tracking-[0.14em] uppercase ${selectedMethod === "card" ? "text-optic" : "text-ash"}`}>
                        Debit Card
                    </span>
                </button>
            </div>

            {/* Info Box */}
            {selectedMethod === "transfer" && (
                <div className="border-l border-optic bg-charcoal px-4 py-3.5 mb-5">
                    <p className="text-ash text-xs leading-relaxed font-light">
                        Paystack will show you a <strong className="text-optic font-medium">dedicated bank account</strong> to transfer to.
                        Supports <strong className="text-optic font-medium">PalmPay, Opay, GTBank, Access, UBA</strong> and all Nigerian banks.
                    </p>
                </div>
            )}

            {selectedMethod === "card" && (
                <div className="border-l border-optic bg-charcoal px-4 py-3.5 mb-5">
                    <p className="text-ash text-xs leading-relaxed font-light">
                        Pay securely with your <strong className="text-optic font-medium">Visa, Mastercard</strong> or any Nigerian
                        debit card via Paystack&apos;s encrypted checkout.
                    </p>
                </div>
            )}

            {/* Paystack Button */}
            {selectedMethod ? (
                amount < 100 ? (
                    <div className="w-full py-4 px-4 border border-graphite bg-charcoal text-center font-mono text-[10px] tracking-[0.16em] uppercase leading-relaxed text-titanium">
                        Paystack requires a minimum of ₦100 for Live Transactions.
                        <br />
                        Please increase your cart total.
                    </div>
                ) : selectedMethod === "transfer" ? (
                    <PaystackButton {...transferProps} className={payButtonClass} />
                ) : (
                    <PaystackButton {...cardProps} className={payButtonClass} />
                )
            ) : (
                <div className="w-full py-4 border border-dashed border-graphite text-ash text-[10px] font-mono tracking-[0.2em] uppercase text-center">
                    Select a Method Above
                </div>
            )}

            {/* Trust Badges */}
            <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2">
                <span className="flex items-center gap-1.5 text-ash text-[9px] font-mono uppercase tracking-[0.16em]">
                    <CheckCircle2 className="w-3 h-3 text-optic" /> Secured by Paystack
                </span>
                <span className="flex items-center gap-1.5 text-ash text-[9px] font-mono uppercase tracking-[0.16em]">
                    <CheckCircle2 className="w-3 h-3 text-optic" /> Instant Verification
                </span>
            </div>
        </div>
    );
};

export default PaystackPayment;
