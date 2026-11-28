import { useEffect } from 'react';
import { ExternalLink, FileText, X } from 'lucide-react';
import { UploadedDeck } from '../types/submission';
import { formatFileSize } from '../utils/validation';

interface PdfPreviewModalProps {
  deck: UploadedDeck | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PdfPreviewModal({ deck, isOpen, onClose }: PdfPreviewModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !deck) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-[2px] p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[85vh] bg-white border border-slate-200 rounded-xl shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3 min-w-0">
            <FileText className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2
                id="pdf-preview-title"
                className="text-sm font-semibold text-slate-900 truncate"
              >
                {deck.name}
              </h2>
              <p className="text-xs text-slate-500 font-mono tabular-nums">
                {formatFileSize(deck.sizeBytes)} · Solution Deck Preview
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={deck.objectUrl}
              download={deck.name}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Download PDF
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close PDF preview"
              className="inline-flex items-center justify-center h-8 w-8 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-slate-100">
          <iframe
            title={`PDF preview for ${deck.name}`}
            src={deck.objectUrl}
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
