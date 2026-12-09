import { BookMarked, BookmarkCheck, IndianRupee } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { reservationService } from '../../services/reservationService.js';
import { transactionService } from '../../services/transactionService.js';
import { formatCurrency, formatDate, getDaysDifference } from '../../utils/formatters.js';

export function MyBorrowingsPage() {
  const [transactions, setTransactions] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('active');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [txRes, resRes] = await Promise.all([
        transactionService.getMyBorrowings(),
        reservationService.getMyReservations(),
      ]);
      setTransactions(txRes.data.transactions || []);
      setReservations(resRes.data.reservations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancelReservation = async (id) => {
    try {
      await reservationService.cancelReservation(id);
      toast.success('Reservation cancelled.');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your borrowings..." />;
  if (error) return <ErrorState title="Failed to load borrowings" message={error} onRetry={loadData} />;

  const activeTxs = transactions.filter((tx) => tx.status !== 'RETURNED');
  const historyTxs = transactions.filter((tx) => tx.status === 'RETURNED');
  const outstandingFine = transactions
    .filter((tx) => !tx.finePaid && (tx.estimatedFine ?? tx.fineAmount) > 0)
    .reduce((sum, tx) => sum + (tx.estimatedFine ?? tx.fineAmount ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            My Borrowed Books
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Track active loans, due dates, return history, and reservations
          </p>
        </div>

        <div className="theme-card flex items-center gap-2 rounded-2xl px-4 py-2.5 shadow-xs">
          <IndianRupee className="h-4 w-4" style={{ color: 'var(--color-danger-text)' }} />
          <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            Outstanding Fines:
          </span>
          <span
            className="text-sm font-bold"
            style={{
              color:
                outstandingFine > 0 ? 'var(--color-danger-text)' : 'var(--color-success-text)',
            }}
          >
            {formatCurrency(outstandingFine)}
          </span>
        </div>
      </div>

      <div
        className="inline-flex flex-wrap gap-1.5 rounded-xl p-1"
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
        }}
      >
        {[
          { id: 'active', label: `Active Loans (${activeTxs.length})` },
          { id: 'history', label: `Return History (${historyTxs.length})` },
          { id: 'reservations', label: `Reservations (${reservations.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition"
            style={
              tab === item.id
                ? {
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-primary-foreground)',
                  }
                : { color: 'var(--color-text-secondary)' }
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'reservations' ? (
        reservations.length === 0 ? (
          <EmptyState
            icon={BookmarkCheck}
            title="No reservations"
            description="You can reserve unavailable titles from the Book Catalogue."
          />
        ) : (
          <div className="space-y-3">
            {reservations.map((res) => (
              <div
                key={res._id}
                className="theme-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 shadow-xs"
              >
                <div>
                  <p className="font-semibold">{res.bookId?.title}</p>
                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    Requested on {formatDate(res.reservationDate || res.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={res.status} />
                  {res.status === 'ACTIVE' && (
                    <button
                      type="button"
                      onClick={() => handleCancelReservation(res._id)}
                      className="rounded-lg px-2.5 py-1 text-xs font-medium"
                      style={{ border: '1px solid var(--color-border)' }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (tab === 'active' ? activeTxs : historyTxs).length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title={tab === 'active' ? 'No active borrowed books' : 'No return history yet'}
          description="Your borrowing activity will appear here."
        />
      ) : (
        <div className="theme-card overflow-hidden rounded-2xl shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead
                className="text-xs uppercase"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderBottom: '1px solid var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <tr>
                  <th className="px-4 py-3">Book & Copy ID</th>
                  <th className="px-4 py-3">Issue Date</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">{tab === 'active' ? 'Time Left' : 'Returned On'}</th>
                  <th className="px-4 py-3">Fine</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {(tab === 'active' ? activeTxs : historyTxs).map((tx) => {
                  const daysRemaining = getDaysDifference(tx.dueDate);
                  const isOverdue = daysRemaining < 0;
                  const fine = tx.estimatedFine ?? tx.fineAmount ?? 0;
                  return (
                    <tr
                      key={tx._id}
                      style={{ borderBottom: '1px solid var(--color-border)' }}
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold">{tx.bookId?.title}</p>
                        <p
                          className="font-mono text-xs"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          {tx.copyId?.copyId}
                        </p>
                      </td>
                      <td className="px-4 py-3.5" style={{ color: 'var(--color-text-secondary)' }}>
                        {formatDate(tx.issueDate)}
                      </td>
                      <td className="px-4 py-3.5" style={{ color: 'var(--color-text-secondary)' }}>
                        {formatDate(tx.dueDate)}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold">
                        {tab === 'active' ? (
                          isOverdue ? (
                            <span style={{ color: 'var(--color-danger-text)' }}>
                              {Math.abs(daysRemaining)} days overdue
                            </span>
                          ) : (
                            <span style={{ color: 'var(--color-success-text)' }}>
                              {daysRemaining} days left
                            </span>
                          )
                        ) : (
                          <span style={{ color: 'var(--color-text-secondary)' }}>
                            {formatDate(tx.returnDate)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {fine > 0 ? (
                          <span
                            className="font-semibold"
                            style={{ color: 'var(--color-danger-text)' }}
                          >
                            {formatCurrency(fine)}
                            {tx.finePaid ? ' (Paid)' : ''}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--color-text-secondary)' }}>—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={tx.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
