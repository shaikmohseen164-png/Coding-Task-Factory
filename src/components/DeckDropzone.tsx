import React, { useRef, useState } from 'react';
import { AlertCircle, Eye, FileText, RefreshCw, Trash2, Upload } from 'lucide-react';
import { UploadedDeck } from '../types/submission';
import { formatFileSize, validatePdfFile } from '../utils/validation';

interface DeckDropzoneProps {
  deck: UploadedDeck | null;
  error?: string;
  onSelectDeck: (file: File) => void;
  onRemoveDeck: () => void;
  onValidationError: (message: string) => void;
  onPreviewDeck: () => void;
}

export function DeckDropzone({
  deck,
  error,
  onSelectDeck,
  onRemoveDeck,
  onValidationError,
  onPreviewDeck,
}: DeckDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const check = validatePdfFile(file);
    if (!check.valid) {
      onValidationError(check.reason ?? 'Invalid PDF file.');
      return;
    }
    onSelectDeck(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const triggerBrowse = () => {
    inputRef.current?.click();
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor="solution-deck-input"
          className="block text-sm font-semibold text-slate-900"
        >
          Upload your solution deck <span className="text-red-600" aria-hidden="true">*</span>
        </label>
        <span className="text-xs font-mono tabular-nums text-slate-500">
          {deck ? `${formatFileSize(deck.sizeBytes)} / 5.00 MB` : 'No file chosen'}
        </span>
      </div>

      <input
        ref={inputRef}
        id="solution-deck-input"
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          handleFile(file);
          e.target.value = '';
        }}
      />

      {!deck ? (
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload your solution deck. Drop your pdf here or browse. Supports pdf file up to 5 MB."
          aria-invalid={Boolean(error)}
          onClick={triggerBrowse}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerBrowse();
            }
          }}
          onDragEnter={handleDragOver}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`group rounded-xl border border-dashed px-6 py-8 text-center transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            isDragging
              ? 'border-blue-600 bg-blue-50/70'
              : error
              ? 'border-red-400 bg-red-50/30 hover:border-red-500'
              : 'border-slate-300 bg-slate-50/60 hover:border-blue-500 hover:bg-slate-50'
          }`}
        >
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 group-hover:text-blue-700 group-hover:border-blue-200 transition-colors">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>

          <p className="text-sm font-medium text-slate-900">
            Drop your pdf here or{' '}
            <span className="text-blue-700 underline underline-offset-4 decoration-blue-300 group-hover:decoration-blue-700">
              browse
            </span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            Supports: pdf file upto 5 MB.
          </p>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-xl border px-4 py-4 transition-colors duration-150 ${
            isDragging
              ? 'border-blue-600 bg-blue-50/50'
              : 'border-slate-200 bg-slate-50/70'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-700">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {deck.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                  PDF Document · {formatFileSize(deck.sizeBytes)} · Ready for submission
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onPreviewDeck}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Preview PDF
              </button>
              <button
                type="button"
                onClick={triggerBrowse}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Replace
              </button>
              <button
                type="button"
                onClick={onRemoveDeck}
                aria-label="Remove uploaded solution deck"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-slate-200 rounded-lg hover:bg-red-50 hover:border-red-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
