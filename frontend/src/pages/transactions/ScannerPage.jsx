import { AlertOctagon, ArrowRight, BookDown, BookUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { QrScanner } from '../../components/qr/QrScanner.jsx';
import { copyService } from '../../services/copyService.js';
import { settingsService } from '../../services/settingsService.js';
import { calculateFine, formatCurrency, formatDate } from '../../utils/formatters.js';

export function ScannerPage() {
  const navigate = useNavigate();
  const [scanResult, setScanResult] = useState(null);
  const [scanError, setScanError] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [settings, setSettings] = useState({ finePerDay: 5, gracePeriodDays: 0 });

  useEffect(() => {
    settingsService
      .getSettings()
      .then((res) => {
        if (res.data?.settings) {
          setSettings({
            finePerDay: res.data.settings.dailyFine ?? 5,
            gracePeriodDays: res.data.settings.gracePeriodDays ?? 0,
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleScan = async (rawCode) => {
    setScanError('');
    setLookingUp(true);
    try {
      const res = await copyService.scanByQr(rawCode);
      const copy = res.data.copy;
      setScanResult(copy);
      toast.success(`Scanned ${copy.copyId}`);
    } catch (err) {
      setScanResult(null);
      setScanError(err.message);
      toast.error(err.message);
    } finally {
      setLookingUp(false);
    }
  };

  const activeTx = scanResult?.currentTransaction;
  const estimatedFine = activeTx
    ? calculateFine(activeTx.dueDate, new Date(), settings)
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          QR Scanner
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Scan any physical copy QR code to inspect status and launch issue or return
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <QrScanner onScan={handleScan} label="Camera & Manual QR Lookup" />

        <div className="theme-card rounded-2xl p-6 shadow-xs">
          <h3 className="text-base font-semibold">Scan Result Preview</h3>

          {lookingUp && <LoadingSpinner label="Looking up copy in database..." />}

          {!lookingUp && scanError && (
            <div
              className="mt-4 rounded-xl p-4 text-sm"
              style={{
                backgroundColor: 'var(--color-danger-bg)',
                color: 'var(--color-danger-text)',
                border: '1px solid var(--color-border)',
              }}
            >
              {scanError}
            </div>
          )}

          {!lookingUp && !scanResult && !scanError && (
            <p className="mt-6 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              Scan a QR label or enter a Copy ID (e.g. BK001-C01) on the left to inspect copy
              details.
            </p>
          )}

          {!lookingUp && scanResult && (
            <div className="mt-4 space-y-4">
              <div
                className="rounded-xl p-4"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className="text-xs font-medium"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      {scanResult.bookId?.category}
                    </span>
                    <h4 className="mt-0.5 text-lg font-bold">{scanResult.bookId?.title}</h4>
                    <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                      {scanResult.bookId?.author}
                    </p>
                  </div>
                  <StatusBadge status={scanResult.status} />
                </div>

                <div
                  className="mt-3 grid grid-cols-2 gap-2 pt-3 text-xs"
                  style={{
                    borderTop: '1px solid var(--color-border)',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  <div>
                    Copy ID:{' '}
                    <span
                      className="font-mono font-semibold"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {scanResult.copyId}
                    </span>
                  </div>
                  <div>Shelf: {scanResult.shelfLocation}</div>
                </div>
              </div>

              {scanResult.status === 'AVAILABLE' && (
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/librarian/issue?copy=${encodeURIComponent(scanResult.copyId)}`)
                  }
                  className="bg-theme-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
                >
                  <BookUp className="h-4 w-4" />
                  Proceed to Issue Workflow
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              {scanResult.status === 'ISSUED' && (
                <div className="space-y-3">
                  {activeTx && (
                    <div
                      className="space-y-1 rounded-xl p-3.5 text-xs"
                      style={{
                        backgroundColor: 'var(--color-warning-bg)',
                        color: 'var(--color-warning-text)',
                        border: '1px solid var(--color-border)',
                      }}
                    >
                      <p className="font-semibold">
                        Borrowed by: {activeTx.studentId?.fullName} ({activeTx.studentId?.studentId})
                      </p>
                      <p>
                        Issued {formatDate(activeTx.issueDate)} • Due{' '}
                        {formatDate(activeTx.dueDate)}
                      </p>
                      {estimatedFine && estimatedFine.overdueDays > 0 && (
                        <p className="font-bold">
                          Overdue: {estimatedFine.overdueDays} days • Est. Fine:{' '}
                          {formatCurrency(estimatedFine.fineAmount)}
                        </p>
                      )}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/librarian/return?copy=${encodeURIComponent(scanResult.copyId)}`)
                    }
                    className="bg-theme-sidebar inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
                  >
                    <BookDown className="h-4 w-4" />
                    Proceed to Return Workflow
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {(scanResult.status === 'LOST' || scanResult.status === 'DAMAGED') && (
                <div
                  className="flex items-start gap-3 rounded-xl p-4 text-sm"
                  style={{
                    backgroundColor: 'var(--color-danger-bg)',
                    color: 'var(--color-danger-text)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-semibold uppercase">
                      Copy Marked as {scanResult.status}
                    </p>
                    <p className="mt-1 text-xs">
                      This physical copy cannot be issued or returned through normal circulation
                      until its status is restored by a librarian.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
