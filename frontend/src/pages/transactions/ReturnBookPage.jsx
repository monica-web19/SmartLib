import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { QrScanner } from '../../components/qr/QrScanner.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { copyService } from '../../services/copyService.js';
import { settingsService } from '../../services/settingsService.js';
import { transactionService } from '../../services/transactionService.js';
import { calculateFine, formatCurrency, formatDate } from '../../utils/formatters.js';

export function ReturnBookPage() {
  const [searchParams] = useSearchParams();
  const { isLibrarian } = useAuth();

  const [copyInfo, setCopyInfo] = useState(null);
  const [loadingCopy, setLoadingCopy] = useState(false);
  const [finePaid, setFinePaid] = useState(true);
  const [notes, setNotes] = useState('');
  const [settings, setSettings] = useState({ finePerDay: 5, gracePeriodDays: 0 });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  const handleScanCopy = async (rawCode) => {
    setLoadingCopy(true);
    try {
      const res = await copyService.scanByQr(rawCode);
      const copy = res.data.copy;
      setCopyInfo(copy);
      if (copy.status !== 'ISSUED') {
        toast.error(`Copy ${copy.copyId} is ${copy.status} and cannot be returned.`);
      } else {
        toast.success(`Active loan loaded for ${copy.copyId}`);
      }
    } catch (err) {
      toast.error(err.message);
      setCopyInfo(null);
    } finally {
      setLoadingCopy(false);
    }
  };

  useEffect(() => {
    const prefilled = searchParams.get('copy');
    if (prefilled) handleScanCopy(prefilled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const activeTx = copyInfo?.currentTransaction;
  const fineSummary = activeTx
    ? calculateFine(activeTx.dueDate, new Date(), settings)
    : { overdueDays: 0, fineAmount: 0 };

  const handleConfirmReturn = async () => {
    if (!isLibrarian || submitting || !activeTx) return;
    setSubmitting(true);
    try {
      const res = await transactionService.returnBook({
        qrCode: copyInfo.copyId,
        finePaid,
        notes,
      });
      const { fineAmount } = res.data;
      toast.success(
        fineAmount > 0
          ? `Book returned! Overdue fine: ${formatCurrency(fineAmount)}`
          : `Copy ${copyInfo.copyId} returned & marked available.`
      );
      await handleScanCopy(copyInfo.copyId);
      setNotes('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Return Books
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Scan an issued physical copy to calculate any overdue fine and close the loan
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <QrScanner
          onScan={handleScanCopy}
          label="Step 1: Scan Issued Book Copy"
          sampleCodes={[
            { code: 'BK001-C01', tag: 'Issued' },
            { code: 'BK002-C01', tag: 'Overdue' },
            { code: 'BK003-C02', tag: 'Overdue' },
          ]}
        />

        <div className="theme-card rounded-2xl p-6 shadow-xs">
          <h3 className="text-base font-semibold">Step 2: Active Loan & Return Confirmation</h3>

          {loadingCopy ? (
            <LoadingSpinner label="Loading active transaction..." />
          ) : !copyInfo ? (
            <p className="mt-6 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              Scan an issued copy QR code on the left to inspect borrower details and due dates.
            </p>
          ) : (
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
                    <p className="font-bold">{copyInfo.bookId?.title}</p>
                    <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                      {copyInfo.bookId?.author}
                    </p>
                  </div>
                  <StatusBadge status={copyInfo.status} />
                </div>
                <p
                  className="mt-2 font-mono text-xs"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  Copy: {copyInfo.copyId}
                </p>
              </div>

              {copyInfo.status !== 'ISSUED' || !activeTx ? (
                <div
                  className="rounded-xl p-3.5 text-sm"
                  style={{
                    backgroundColor: 'var(--color-success-bg)',
                    color: 'var(--color-success-text)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  This copy is currently <strong>{copyInfo.status}</strong> with no open borrowing
                  transaction.
                </div>
              ) : (
                <>
                  <div
                    className="space-y-2 rounded-xl p-4 text-sm"
                    style={{ border: '1px solid var(--color-border)' }}
                  >
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--color-text-secondary)' }}>Borrower</span>
                      <span className="font-semibold">
                        {activeTx.studentId?.fullName} ({activeTx.studentId?.studentId})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--color-text-secondary)' }}>Issue Date</span>
                      <span>{formatDate(activeTx.issueDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--color-text-secondary)' }}>Due Date</span>
                      <span className="font-medium">{formatDate(activeTx.dueDate)}</span>
                    </div>
                    <div
                      className="flex justify-between pt-2"
                      style={{ borderTop: '1px solid var(--color-border)' }}
                    >
                      <span style={{ color: 'var(--color-text-secondary)' }}>Overdue Days</span>
                      <span
                        className="font-semibold"
                        style={{
                          color:
                            fineSummary.overdueDays > 0
                              ? 'var(--color-danger-text)'
                              : 'var(--color-success-text)',
                        }}
                      >
                        {fineSummary.overdueDays} days
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--color-text-secondary)' }}>
                        Estimated Fine (₹{settings.finePerDay}/day)
                      </span>
                      <span
                        className="text-base font-bold"
                        style={{ color: 'var(--color-danger-text)' }}
                      >
                        {formatCurrency(fineSummary.fineAmount)}
                      </span>
                    </div>
                  </div>

                  {fineSummary.fineAmount > 0 && (
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={finePaid}
                        onChange={(e) => setFinePaid(e.target.checked)}
                        className="rounded"
                      />
                      Mark {formatCurrency(fineSummary.fineAmount)} fine as collected
                    </label>
                  )}

                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional condition or return notes..."
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                  />

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setConfirmOpen(true)}
                    className="bg-theme-sidebar inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-50"
                  >
                    <CheckCircle2
                      className="h-4 w-4"
                      style={{ color: 'var(--color-sidebar-accent)' }}
                    />
                    {submitting ? 'Processing...' : 'Complete Return'}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmReturn}
        title="Confirm Book Return"
        message={`Confirm return of copy ${copyInfo?.copyId} from ${activeTx?.studentId?.fullName}?${
          fineSummary.fineAmount > 0
            ? ` Overdue fine: ${formatCurrency(fineSummary.fineAmount)}.`
            : ''
        }`}
        confirmLabel="Confirm Return"
        danger={false}
      />
    </div>
  );
}
