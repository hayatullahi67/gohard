import React, { useEffect, useState } from 'react';
import { CalendarDays, Download, ExternalLink, FileText, Loader2, ShieldCheck } from 'lucide-react';
import Modal, { ModalClose } from '@/components/ui/Modal';
import {
    createReceiptPdfUrl,
    downloadReceiptPdf,
    formatCurrency,
    getReceiptNumber,
    type ReceiptAudience,
    type ReceiptOrder,
} from '@/lib/receipt';

interface ReceiptPreviewModalProps {
    order: ReceiptOrder | null;
    audience: ReceiptAudience;
    onClose: () => void;
}

const ReceiptPreviewModal: React.FC<ReceiptPreviewModalProps> = ({ order, audience, onClose }) => {
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!order) return;

        const url = createReceiptPdfUrl(order, audience);
        setPdfUrl(url);

        return () => {
            URL.revokeObjectURL(url);
            setPdfUrl(null);
        };
    }, [order, audience]);

    if (!order) return null;

    const receiptNumber = getReceiptNumber(order);
    const issuedDate = order.created_at
        ? new Date(order.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
        : new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

    return (
        <Modal open={!!order} onClose={onClose} widthClass="max-w-6xl" closeLabel="Close receipt preview">
            <div className="flex h-[92vh] flex-col overflow-hidden border border-white/10 bg-ink text-paper shadow-2xl">
                {/* Header */}
                <div className="flex flex-col gap-5 border-b border-white/10 px-5 py-5 md:flex-row md:items-center md:justify-between md:px-8">
                    <div className="flex min-w-0 items-start gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold/40 bg-gold/10">
                            <FileText className="h-5 w-5 text-gold" strokeWidth={1.5} />
                        </div>
                        <div className="min-w-0">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                <p className="eyebrow text-gold">Receipt Preview</p>
                                <span className="flex items-center gap-1 border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.18em] text-emerald-300">
                                    <ShieldCheck className="h-3 w-3" />
                                    {order.status || 'Paid'}
                                </span>
                            </div>
                            <h2 className="break-words font-display text-2xl uppercase leading-none tracking-wide md:text-3xl">
                                {receiptNumber}
                            </h2>
                            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/45">
                                <span className="flex items-center gap-1.5">
                                    <CalendarDays className="h-3.5 w-3.5 text-paper/40" />
                                    {issuedDate}
                                </span>
                                <span>{formatCurrency(order.total_amount || 0)}</span>
                                <span>{audience === 'admin' ? 'Admin Copy' : 'Customer Copy'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {pdfUrl && (
                            <a
                                href={pdfUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex flex-1 items-center justify-center gap-2 border border-white/15 px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-paper transition-colors hover:border-gold hover:text-gold md:flex-none"
                            >
                                <ExternalLink className="h-4 w-4" /> Open
                            </a>
                        )}
                        <button
                            type="button"
                            onClick={() => downloadReceiptPdf(order, audience)}
                            className="flex flex-1 items-center justify-center gap-2 bg-gold px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-paper md:flex-none"
                        >
                            <Download className="h-4 w-4" /> Download
                        </button>
                        <ModalClose onClick={onClose} className="border-white/15 text-white/60 hover:border-white hover:text-white" label="Close receipt preview" />
                    </div>
                </div>

                {/* Preview */}
                <div className="min-h-0 flex-1 bg-white/[0.03] p-3 md:p-6">
                    <div className="h-full w-full overflow-hidden border border-white/10 bg-paper shadow-xl">
                        {pdfUrl ? (
                            <iframe title={`${receiptNumber} PDF receipt`} src={pdfUrl} className="h-full w-full bg-white" />
                        ) : (
                            <div className="flex h-full items-center justify-center">
                                <Loader2 className="mr-3 h-5 w-5 animate-spin text-gold" />
                                <span className="eyebrow text-paper/50">Preparing Receipt</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="border-t border-white/10 px-5 py-3 text-center md:px-8">
                    <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-paper/35">
                        Review before download. This preview matches the saved PDF file.
                    </p>
                </div>
            </div>
        </Modal>
    );
};

export default ReceiptPreviewModal;
