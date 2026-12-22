import React, { useState } from 'react';
import { Download, Eye, ReceiptText } from 'lucide-react';
import Modal, { ModalClose } from '@/components/ui/Modal';
import ReceiptPreviewModal from '@/components/receipt/ReceiptPreviewModal';
import { downloadReceiptPdf, type ReceiptOrder } from '@/lib/receipt';
import {
    STATUS_OPTIONS,
    formatStatus,
    lineItemsOf,
    normalizeStatus,
    shortOrderId,
    statusPillClass,
    type OrderRecord,
} from '@/lib/orders';

interface OrderDetailsModalProps {
    order: OrderRecord | null;
    onClose: () => void;
    onStatusUpdate: (status: string) => void | Promise<void>;
}

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <h3 className="mb-5 border-b border-ink/10 pb-3 font-mono text-[10px] uppercase tracking-[0.3em] text-clay">{children}</h3>
);

const DataLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-clay">{children}</p>
);

const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({ order, onClose, onStatusUpdate }) => {
    const [receiptPreviewOrder, setReceiptPreviewOrder] = useState<ReceiptOrder | null>(null);

    if (!order) return null;

    const normalizedStatus = normalizeStatus(order.status);
    const items = lineItemsOf(order);

    return (
        <>
            <Modal open={!!order} onClose={onClose} widthClass="max-w-5xl" closeLabel="Close order details">
                <div className="flex max-h-[92vh] flex-col overflow-hidden border border-white/10 bg-paper text-ink shadow-2xl">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-6 bg-ink px-6 py-6 text-paper md:px-8">
                        <div>
                            <div className="mb-2.5 flex flex-wrap items-center gap-2.5">
                                <span className="eyebrow text-gold">Operational Intel</span>
                                <span
                                    className={`border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] ${statusPillClass(
                                        order.status,
                                    )}`}
                                >
                                    {formatStatus(order.status)}
                                </span>
                            </div>
                            <h2 className="font-display text-3xl uppercase leading-none tracking-wide md:text-4xl">
                                Order #GHR-{shortOrderId(order.id)}
                            </h2>
                        </div>
                        <ModalClose
                            onClick={onClose}
                            label="Close order details"
                            className="shrink-0 border-white/15 text-white/60 hover:border-white hover:text-white"
                        />
                    </div>

                    {/* Body */}
                    <div className="grid flex-1 grid-cols-1 gap-8 overflow-y-auto p-6 md:p-8 lg:grid-cols-2 lg:gap-10">
                        <div className="space-y-9">
                            <section>
                                <SectionTitle>Customer Profile</SectionTitle>
                                <div className="space-y-4">
                                    <div>
                                        <DataLabel>Full Name</DataLabel>
                                        <p className="text-sm font-semibold uppercase tracking-[0.04em] text-ink">
                                            {order.customer_name || '—'}
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <DataLabel>Email Source</DataLabel>
                                            <p className="break-all text-xs font-medium text-ink/75">{order.email || '—'}</p>
                                        </div>
                                        <div>
                                            <DataLabel>Comm Line</DataLabel>
                                            <p className="text-xs font-medium text-ink/75">{order.phone || '—'}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="mb-1 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-emerald-700">
                                            <span className="h-1 w-1 rounded-full bg-emerald-500" /> WhatsApp Verified
                                        </p>
                                        <p className="text-xs font-medium text-ink/75">{order.whatsapp || '—'}</p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <SectionTitle>Drop Location</SectionTitle>
                                <div className="space-y-4">
                                    <div>
                                        <DataLabel>Destination Address</DataLabel>
                                        <p className="text-xs font-medium uppercase leading-relaxed text-ink/75">{order.address || '—'}</p>
                                    </div>
                                    <div>
                                        <DataLabel>State Sector</DataLabel>
                                        <p className="text-sm font-semibold uppercase text-ink">{order.state || '—'}</p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <SectionTitle>Operational Controls</SectionTitle>
                                <div className="flex flex-wrap gap-2.5">
                                    {STATUS_OPTIONS.map((status) => (
                                        <button
                                            key={status.value}
                                            type="button"
                                            onClick={() => onStatusUpdate(status.value)}
                                            className={`border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                                                normalizedStatus === status.value
                                                    ? 'border-ink bg-ink text-gold'
                                                    : 'border-ink/15 text-ink/55 hover:border-ink hover:text-ink'
                                            }`}
                                        >
                                            Set {status.label}
                                        </button>
                                    ))}
                                </div>
                            </section>

                            <section>
                                <SectionTitle>Receipt Generator</SectionTitle>
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <button
                                        type="button"
                                        onClick={() => setReceiptPreviewOrder(order as ReceiptOrder)}
                                        className="flex items-center justify-center gap-2 bg-gold px-4 py-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-gold"
                                    >
                                        <Eye className="h-4 w-4" /> View PDF
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => downloadReceiptPdf(order as ReceiptOrder, 'admin')}
                                        className="flex items-center justify-center gap-2 border border-ink/20 px-4 py-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink"
                                    >
                                        <Download className="h-4 w-4" /> Download PDF
                                    </button>
                                </div>
                                <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-clay">
                                    <ReceiptText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-deep" />
                                    PDF includes buyer, delivery, items, total, and status.
                                </p>
                            </section>
                        </div>

                        {/* Arsenal Manifest */}
                        <div className="border border-ink/10 bg-bone/60 p-6 md:p-7">
                            <SectionTitle>Arsenal Manifest</SectionTitle>
                            <div className="space-y-5">
                                {items.length === 0 && (
                                    <p className="py-8 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-clay">
                                        No items found on this order.
                                    </p>
                                )}
                                {items.map((item, idx) => {
                                    const quantity = Number(item.quantity || 0);
                                    const price = Number(item.price || 0);
                                    return (
                                        <div key={idx} className="flex items-center gap-4">
                                            <div className="h-16 w-14 shrink-0 overflow-hidden border border-ink/10 bg-bone-deep">
                                                <img
                                                    src={String(item.image_url || item.image || '')}
                                                    alt=""
                                                    className="product-blend h-full w-full object-contain p-0.5"
                                                />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-xs font-semibold uppercase tracking-[0.05em] text-ink">
                                                    {String(item.name || 'Product')}
                                                </p>
                                                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-clay">
                                                    Qty: {quantity} • ₦{price.toLocaleString()}
                                                </p>
                                            </div>
                                            <p className="shrink-0 text-sm font-semibold text-ink">
                                                ₦{(price * quantity).toLocaleString()}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-8 space-y-3 border-t border-ink/10 pt-5">
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-clay">Subtotal Asset Value</span>
                                    <span className="font-display text-xl tracking-wide text-ink">
                                        ₦{(order.total_amount || 0).toLocaleString()}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-clay">Logistics Fee</span>
                                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-emerald-700">
                                        Calculated on Delivery
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-ink/10 bg-paper px-6 py-4 text-center">
                        <p className="font-mono text-[8px] uppercase tracking-[0.34em] text-clay">
                            GOHARDREPUBLIC SECURE FULFILLMENT SYSTEMS v2.0
                        </p>
                    </div>
                </div>
            </Modal>

            <ReceiptPreviewModal
                order={receiptPreviewOrder}
                audience="admin"
                onClose={() => setReceiptPreviewOrder(null)}
            />
        </>
    );
};

export default OrderDetailsModal;
