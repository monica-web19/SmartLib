import { Download, Printer } from 'lucide-react';
import { Modal } from '../common/Modal.jsx';
import { StatusBadge } from '../common/StatusBadge.jsx';

export function QrPreviewModal({ isOpen, onClose, copy, bookTitle }) {
  if (!copy) return null;
  const code = copy.copyId || copy.copyCode;

  const handleDownload = () => {
    if (!copy.qrImageUrl) return;
    const link = document.createElement('a');
    link.href = copy.qrImageUrl;
    link.download = `${code}.png`;
    link.click();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="QR Label Preview & Reprint" maxWidth="max-w-sm">
      <div className="flex flex-col items-center text-center">
        <div
          className="flex flex-col items-center rounded-2xl p-6"
          style={{
            backgroundColor: 'var(--color-surface-secondary)',
            border: '1px solid var(--color-border)',
          }}
        >
          {copy.qrImageUrl && (
            <img
              src={copy.qrImageUrl}
              alt={`QR code for ${code}`}
              className="h-48 w-48 rounded-xl border border-stone-200 bg-white p-2"
            />
          )}
          <p className="mt-3 font-mono text-base font-bold">{code}</p>
          {bookTitle && (
            <p className="mt-1 text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              {bookTitle}
            </p>
          )}
          <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Shelf: {copy.shelfLocation}
          </p>
          <div className="mt-2.5">
            <StatusBadge status={copy.status} />
          </div>
        </div>

        <div className="no-print mt-5 flex w-full gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition hover:opacity-85"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              border: '1px solid var(--color-border)',
            }}
          >
            <Download className="h-3.5 w-3.5" />
            Download PNG
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="bg-theme-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition"
          >
            <Printer className="h-3.5 w-3.5" />
            Reprint Label
          </button>
        </div>
      </div>
    </Modal>
  );
}
