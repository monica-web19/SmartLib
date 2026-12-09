import { AlertTriangle, ArrowRight, BookMarked, BookOpen, Clock, IndianRupee } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { StatCard } from '../../components/common/StatCard.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { settingsService } from '../../services/settingsService.js';
import { transactionService } from '../../services/transactionService.js';
import { formatCurrency, formatDate, getDaysDifference } from '../../utils/formatters.js';

export function StudentDashboardPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [maxBooks, setMaxBooks] = useState(5);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [txRes, settingsRes] = await Promise.all([
        transactionService.getMyBorrowings(),
        settingsService.getSettings(),
      ]);
      setTransactions(txRes.data.transactions || []);
      if (settingsRes.data?.settings?.maximumBooksPerStudent) {
        setMaxBooks(settingsRes.data.settings.maximumBooksPerStudent);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <LoadingSpinner label="Loading your dashboard..." />;
  if (error) return <ErrorState title="Dashboard unavailable" message={error} onRetry={loadData} />;

  const activeLoans = transactions.filter((tx) => tx.status !== 'RETURNED');
  const dueSoonCount = activeLoans.filter((tx) => {
    const d = getDaysDifference(tx.dueDate);
    return d >= 0 && d <= 3;
  }).length;
  const overdueCount = activeLoans.filter((tx) => getDaysDifference(tx.dueDate) < 0).length;
  const totalFines = transactions
    .filter((tx) => !tx.finePaid && (tx.estimatedFine || tx.fineAmount) > 0)
    .reduce((sum, tx) => sum + (tx.estimatedFine ?? tx.fineAmount ?? 0), 0);
  const recentReturned = transactions.filter((tx) => tx.status === 'RETURNED').slice(0, 4);

  return (
    <div className="space-y-6">
      <div
        className="flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6 shadow-sm sm:p-8"
        style={{
          backgroundColor: 'var(--color-sidebar)',
          color: 'var(--color-sidebar-text)',
          border: '1px solid var(--color-sidebar-border)',
        }}
      >
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: 'var(--color-sidebar-accent)' }}
          >
            Student Portal • {user?.studentId}
          </p>
          <h1 className="font-display mt-2 text-2xl font-bold sm:text-3xl">
            Welcome back, {user?.fullName?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm opacity-80">
            {user?.department} • {user?.academicYear || 'University Member'}
          </p>
        </div>

        <Link
          to="/student/catalog"
          className="bg-theme-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition"
        >
          <BookOpen className="h-4 w-4" />
          Browse Catalogue
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Currently Borrowed"
          value={activeLoans.length}
          subtitle={`Max limit: ${maxBooks} books`}
          icon={BookMarked}
          accent="primary"
        />
        <StatCard title="Due Soon (≤ 3d)" value={dueSoonCount} icon={Clock} accent="amber" />
        <StatCard title="Overdue Books" value={overdueCount} icon={AlertTriangle} accent="rose" />
        <StatCard
          title="Outstanding Fines"
          value={formatCurrency(totalFines)}
          icon={IndianRupee}
          accent={totalFines > 0 ? 'rose' : 'slate'}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="theme-card rounded-2xl p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">Currently Borrowed Books</h2>
            <Link
              to="/student/borrowings"
              className="text-xs font-semibold hover:underline"
              style={{ color: 'var(--color-primary)' }}
            >
              View all
            </Link>
          </div>
          {activeLoans.length === 0 ? (
            <p
              className="rounded-xl p-4 text-sm"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                color: 'var(--color-text-secondary)',
              }}
            >
              You have no active borrowed books.
            </p>
          ) : (
            <div className="space-y-3">
              {activeLoans.map((tx) => {
                const daysRemaining = getDaysDifference(tx.dueDate);
                const isOverdue = daysRemaining < 0;
                return (
                  <div
                    key={tx._id}
                    className="flex items-center justify-between rounded-xl p-4"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div>
                      <p className="font-semibold">{tx.bookId?.title}</p>
                      <p
                        className="mt-0.5 font-mono text-xs"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {tx.copyId?.copyId} • Due {formatDate(tx.dueDate)}
                      </p>
                    </div>
                    <div className="text-right">
                      {isOverdue ? (
                        <span
                          className="text-xs font-bold"
                          style={{ color: 'var(--color-danger-text)' }}
                        >
                          {Math.abs(daysRemaining)}d overdue
                        </span>
                      ) : (
                        <span
                          className="text-xs font-semibold"
                          style={{ color: 'var(--color-success-text)' }}
                        >
                          {daysRemaining}d left
                        </span>
                      )}
                      <div className="mt-1">
                        <StatusBadge status={tx.status} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="theme-card rounded-2xl p-6 shadow-xs">
          <h2 className="mb-4 text-base font-semibold">Recently Returned Books</h2>
          {recentReturned.length === 0 ? (
            <p
              className="rounded-xl p-4 text-sm"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                color: 'var(--color-text-secondary)',
              }}
            >
              Your completed returns will appear here.
            </p>
          ) : (
            <div className="space-y-3">
              {recentReturned.map((tx) => (
                <div
                  key={tx._id}
                  className="flex items-center justify-between rounded-xl p-4 text-sm"
                  style={{ border: '1px solid var(--color-border)' }}
                >
                  <div>
                    <p className="font-semibold">{tx.bookId?.title}</p>
                    <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                      Returned {formatDate(tx.returnDate)}
                    </p>
                  </div>
                  <StatusBadge status="returned" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
