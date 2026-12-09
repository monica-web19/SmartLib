import { ArrowLeftRight, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { transactionService } from '../../services/transactionService.js';
import { formatCurrency, formatDate, getDaysDifference } from '../../utils/formatters.js';

export function CirculationListPage({
  title = 'Transaction History',
  subtitle = 'Complete audit log of issued, due, overdue, and returned books',
  defaultFilter = 'all',
}) {
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState(defaultFilter);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    setFilter(defaultFilter);
  }, [defaultFilter]);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await transactionService.getTransactions({
        status: filter,
        search: debouncedSearch,
      });
      setTransactions(res.data.transactions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter, debouncedSearch]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleSettleFine = async (txId) => {
    try {
      await transactionService.settleFine(txId);
      toast.success('Fine marked as settled.');
      fetchTransactions();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {subtitle}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--color-text-secondary)' }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by book title, Copy ID, or student..."
            className="w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm focus:outline-none"
          />
        </div>

        <div
          className="flex flex-wrap gap-1.5 rounded-xl p-1"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
          }}
        >
          {[
            { id: 'all', label: 'All' },
            { id: 'active', label: 'Active' },
            { id: 'dueSoon', label: 'Due Soon' },
            { id: 'overdue', label: 'Overdue' },
            { id: 'returned', label: 'Returned' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
              style={
                filter === tab.id
                  ? {
                      backgroundColor: 'var(--color-primary)',
                      color: 'var(--color-primary-foreground)',
                    }
                  : { color: 'var(--color-text-secondary)' }
              }
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading transactions..." />
      ) : error ? (
        <ErrorState title="Failed to load transactions" message={error} onRetry={fetchTransactions} />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="No matching transactions"
          description="Try switching the status filter or search query."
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
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Issue Date</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Days Remaining</th>
                  <th className="px-4 py-3">Fine</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const isReturned = tx.status === 'RETURNED';
                  const daysRemaining = isReturned ? null : getDaysDifference(tx.dueDate);
                  return (
                    <tr
                      key={tx._id}
                      style={{ borderBottom: '1px solid var(--color-border)' }}
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold">{tx.bookId?.title || '—'}</p>
                        <p
                          className="font-mono text-xs"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          {tx.copyId?.copyId || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p>{tx.studentId?.fullName}</p>
                        <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                          {tx.studentId?.studentId}
                        </p>
                      </td>
                      <td className="px-4 py-3.5" style={{ color: 'var(--color-text-secondary)' }}>
                        {formatDate(tx.issueDate)}
                      </td>
                      <td className="px-4 py-3.5" style={{ color: 'var(--color-text-secondary)' }}>
                        {formatDate(tx.dueDate)}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold">
                        {isReturned ? (
                          <span style={{ color: 'var(--color-text-secondary)' }}>
                            Returned {formatDate(tx.returnDate)}
                          </span>
                        ) : daysRemaining < 0 ? (
                          <span style={{ color: 'var(--color-danger-text)' }}>
                            {Math.abs(daysRemaining)} days overdue
                          </span>
                        ) : daysRemaining === 0 ? (
                          <span style={{ color: 'var(--color-warning-text)' }}>Due today</span>
                        ) : (
                          <span style={{ color: 'var(--color-success-text)' }}>
                            {daysRemaining} days left
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {tx.fineAmount > 0 ? (
                          <div className="flex items-center gap-2">
                            <span
                              className="font-semibold"
                              style={{ color: 'var(--color-danger-text)' }}
                            >
                              {formatCurrency(tx.fineAmount)}
                            </span>
                            {isReturned && !tx.finePaid && (
                              <button
                                type="button"
                                onClick={() => handleSettleFine(tx._id)}
                                className="rounded-lg px-2 py-0.5 text-xs font-semibold"
                                style={{
                                  backgroundColor: 'var(--color-accent)',
                                  color: 'var(--color-accent-text)',
                                }}
                              >
                                Mark Paid
                              </button>
                            )}
                            {tx.finePaid && (
                              <span
                                className="text-xs font-medium"
                                style={{ color: 'var(--color-success-text)' }}
                              >
                                Paid
                              </span>
                            )}
                          </div>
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
