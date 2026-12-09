import { Download, Eye, Printer } from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from '../common/StatusBadge.jsx';
import { QrPreviewModal } from './QrPreviewModal.jsx';

export function QrLabelCard({ copy, bookTitle }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const code = copy.copyId || copy.copyCode;

  const handleDownload = () => {
    if (!copy.qrImageUrl) return;
    const link = document.createElement('a');
    link.href = copy.qrImageUrl;
    link.download = `${code}.png`;
    link.click();
  };

  return (
    <>
      <div className="theme-card flex flex-col items-center rounded-2xl p-4 text-center shadow-xs">
        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          title="Preview QR Label"
          className="group relative rounded-xl focus:outline-none"
        >
          {copy.qrImageUrl ? (
            <img
              src={copy.qrImageUrl}
              alt={`QR code for ${code}`}
              className="h-32 w-32 rounded-xl border border-stone-200 bg-white p-1.5 transition group-hover:scale-[1.03]"
            />
          ) : (
            <div
              className="flex h-32 w-32 items-center justify-center rounded-xl text-xs"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                color: 'var(--color-text-secondary)',
              }}
            >
              Generating QR...
            </div>
          )}
        </button>

        <p
          className="mt-2.5 font-mono text-xs font-semibold"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {code}
        </p>
        {bookTitle && (
          <p
            className="mt-0.5 line-clamp-1 text-xs"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {bookTitle}
          </p>
        )}
        <p
          className="mt-0.5 text-[11px] opacity-75"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {copy.shelfLocation}
        </p>
        <div className="mt-2.5 flex items-center gap-1">
          <StatusBadge status={copy.status} />
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            title="Preview & Reprint QR"
            className="no-print rounded-lg p-1.5 transition hover:opacity-80"
            style={{
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleDownload}
            title="Download QR PNG"
            className="no-print rounded-lg p-1.5 transition hover:opacity-80"
            style={{
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            title="Print QR Label"
            className="no-print rounded-lg p-1.5 transition hover:opacity-80"
            style={{
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <Printer className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <QrPreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        copy={copy}
        bookTitle={bookTitle}
      />
    </>
  );
}
