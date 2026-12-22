import React, { useEffect, useState } from 'react';
import { CalendarDays, Download, ExternalLink, FileText, Loader2, ShieldCheck, X } from 'lucide-react';
import {
  createReceiptPdfUrl,
  downloadReceiptPdf,
  formatCurrency,
  getReceiptNumber,
  ReceiptAudience,
  ReceiptOrder,
} from '../lib/receipt';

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
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-4 md:p-6 font-body antialiased">
      <button
        type="button"
        aria-label="Close receipt preview"
        className="absolute inset-0 bg-carbon/90 backdrop-blur-xl"
        onClick={onClose}
      />

      <div className="relative w-full max-w-7xl h-[94vh] bg-charcoal border border-graphite shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-carbon border-b border-graphite px-4 py-4 md:px-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-11 h-11 border border-graphite bg-charcoal flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-optic" strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <p className="font-mono text-[9px] text-ash uppercase tracking-[0.3em]">Receipt Preview</p>
                <span className="border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.18em] text-emerald-300 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  {order.status || 'Paid'}
                </span>
              </div>
              <h2 className="font-display font-bold text-lg md:text-2xl uppercase tracking-tight text-optic break-words">
                {receiptNumber}
              </h2>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ash">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-ash" />
                  {issuedDate}
                </span>
                <span className="text-titanium">{formatCurrency(order.total_amount || 0)}</span>
                <span>{audience === 'admin' ? 'Admin Copy' : 'Customer Copy'}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-[1fr_1fr_auto] sm:flex sm:items-center gap-2">
            {pdfUrl && (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="border border-graphite text-titanium px-3 sm:px-4 py-3 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors hover:border-optic hover:text-optic flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Open
              </a>
            )}
            <button
              type="button"
              onClick={() => downloadReceiptPdf(order, audience)}
              className="bg-optic text-carbon px-3 sm:px-5 py-3 rounded-full font-mono text-[10px] font-medium uppercase tracking-[0.18em] transition-colors hover:bg-titanium flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-3 border border-graphite text-ash hover:text-optic hover:border-optic transition-colors"
              aria-label="Close receipt preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PDF frame */}
        <div className="flex-1 bg-carbon p-2 sm:p-3 md:p-6 min-h-0">
          <div className="h-full w-full border border-graphite overflow-hidden bg-charcoal">
            {pdfUrl ? (
              <iframe
                title={`${receiptNumber} PDF receipt`}
                src={pdfUrl}
                className="w-full h-full bg-white"
              />
            ) : (
              <div className="h-full flex items-center justify-center text-ash">
                <Loader2 className="w-5 h-5 animate-spin mr-3 text-optic" />
                <span className="font-mono text-[10px] uppercase tracking-[0.3em]">Preparing Receipt</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-carbon border-t border-graphite px-4 py-3 md:px-7">
          <p className="font-mono text-[8px] uppercase tracking-[0.3em] text-ash text-center leading-relaxed">
            Review before download. This preview matches the saved PDF file.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReceiptPreviewModal;
