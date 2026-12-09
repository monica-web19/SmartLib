import {
  AlertTriangle,
  ArrowLeftRight,
  BookCheck,
  BookCopy,
  BookDown,
  BookUp,
  Library,
  QrCode,
  Search,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { StatCard } from '../../components/common/StatCard.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { useTheme } from '../../hooks/useTheme.js';
import { reportService } from '../../services/reportService.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

export function DashboardPage() {
  const { tokens } = useTheme();
  const [dashboard, setDashboard] = useState(null);
  const [overdueList, setOverdueList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('all');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, overdueRes] = await Promise.all([
        reportService.getDashboard(),
        reportService.getOverdue(),
      ]);
      setDashboard(dashRes.data);
      setOverdueList(overdueRes.data?.overdue || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const mostBorrowedData = useMemo(
    () =>
      (dashboard?.mostBorrowedBooks || []).map((b) => ({
        name: b.title.length > 18 ? `${b.title.slice(0, 18)}…` : b.title,
        borrows: b.borrowCount || 0,
      })),
    [dashboard]
  );

  const filteredRecent = useMemo(() => {
    const now = new Date();
    return (dashboard?.recentTransactions || []).filter((tx) => {
      if (dateFilter === 'today') {
        const today = now.toISOString().slice(0, 10);
        if (tx.issueDate?.slice(0, 10) !== today) return false;
      } else if (dateFilter === '7d') {
        const weekAgo = new Date(now.getTime() - 7 * 86400000);
        if (new Date(tx.issueDate) < weekAgo) return false;
      }
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        tx.bookId?.title?.toLowerCase().includes(q) ||
        tx.copyId?.copyId?.toLowerCase().includes(q) ||
        tx.studentId?.fullName?.toLowerCase().includes(q) ||
        tx.studentId?.studentId?.toLowerCase().includes(q)
      );
    });
  }, [dashboard, search, dateFilter]);

  if (loading) return <LoadingSpinner label="Loading library dashboard..." />;
  if (error) return <ErrorState title="Dashboard unavailable" message={error} onRetry={loadDashboard} />;

  const metrics = dashboard?.metrics || {};
  const tooltipStyle = {
    backgroundColor: tokens.surface,
    borderColor: tokens.border,
    color: tokens.textPrimary,
    borderRadius: '12px',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Librarian Dashboard
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Real-time overview of physical copies, circulation, and student borrowing
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/librarian/scanner"
            className="bg-theme-sidebar inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:opacity-90"
          >
            <QrCode className="h-4 w-4" style={{ color: 'var(--color-sidebar-accent)' }} />
            QR Scanner
          </Link>
          <Link
            to="/librarian/issue"
            className="bg-theme-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition"
          >
            <BookUp className="h-4 w-4" />
            Issue Book
          </Link>
          <Link
            to="/librarian/return"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:opacity-85"
            style={{
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text-primary)',
              border: '1px solid var(--color-border)',
            }}
          >
            <BookDown className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />
            Return Book
          </Link>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard title="Total Copies" value={metrics.totalCopies ?? 0} icon={Library} accent="forest" />
        <StatCard
          title="Available"
          value={metrics.availableCopies ?? 0}
          icon={BookCheck}
          accent="primary"
        />
        <StatCard title="Issued" value={metrics.issuedCopies ?? 0} icon={BookCopy} accent="amber" />
        <StatCard
          title="Overdue"
          value={metrics.overdueLoans ?? 0}
          icon={AlertTriangle}
          accent="rose"
        />
        <StatCard
          title="Students"
          value={metrics.totalStudents ?? 0}
          icon={Users}
          accent="slate"
        />
        <StatCard
          title="Today's Tx"
          value={metrics.todaysTransactions ?? 0}
          icon={ArrowLeftRight}
          accent="primary"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="theme-card rounded-2xl p-6 shadow-xs">
          <h2 className="text-base font-semibold">Monthly Borrowing Trends</h2>
          <p className="mb-4 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Issued vs returned copies from database transactions
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboard?.monthlyActivity || []}>
                <CartesianGrid strokeDasharray="3 3" stroke={tokens.border} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: tokens.textSecondary }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: tokens.textSecondary }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="issued"
                  name="Issued"
                  fill={tokens.chartPrimary}
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="returned"
                  name="Returned"
                  fill={tokens.chartSecondary}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="theme-card rounded-2xl p-6 shadow-xs">
          <h2 className="text-base font-semibold">Most Borrowed Books</h2>
          <p className="mb-4 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Top titles by cumulative checkouts
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mostBorrowedData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={tokens.border} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: tokens.textSecondary }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={135}
                  tick={{ fontSize: 11, fill: tokens.textSecondary }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="borrows"
                  name="Total Borrows"
                  fill={tokens.chartPrimary}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Overdue Summary + Recent Transactions */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="theme-card rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Overdue Summary</h2>
            <Link
              to="/librarian/due-dates"
              className="text-xs font-semibold hover:underline"
              style={{ color: 'var(--color-primary)' }}
            >
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {overdueList.length === 0 ? (
              <p
                className="rounded-xl p-4 text-sm"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                No overdue copies right now.
              </p>
            ) : (
              overdueList.slice(0, 5).map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl p-3.5 text-sm"
                  style={{
                    backgroundColor: 'var(--color-danger-bg)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold">{item.bookId?.title}</p>
                    <span className="font-semibold" style={{ color: 'var(--color-danger-text)' }}>
                      {formatCurrency(item.fineAmount)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    {item.studentId?.fullName} ({item.studentId?.studentId}) • {item.overdueDays}d
                    overdue
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="theme-card rounded-2xl p-6 shadow-xs xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold">Recent Transactions</h2>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                  style={{ color: 'var(--color-text-secondary)' }}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search book, copy, student..."
                  className="rounded-xl border py-1.5 pl-8 pr-3 text-xs focus:outline-none"
                />
              </div>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-xl border px-2.5 py-1.5 text-xs"
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="7d">Last 7 Days</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead
                className="text-xs uppercase"
                style={{
                  borderBottom: '1px solid var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <tr>
                  <th className="py-2.5 pr-4">Book & Copy</th>
                  <th className="py-2.5 pr-4">Student</th>
                  <th className="py-2.5 pr-4">Due Date</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecent.map((tx) => (
                  <tr key={tx._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{tx.bookId?.title || '—'}</p>
                      <p
                        className="font-mono text-xs"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {tx.copyId?.copyId || '—'}
                      </p>
                    </td>
                    <td className="py-3 pr-4" style={{ color: 'var(--color-text-secondary)' }}>
                      {tx.studentId?.fullName}{' '}
                      <span className="text-xs">({tx.studentId?.studentId})</span>
                    </td>
                    <td className="py-3 pr-4" style={{ color: 'var(--color-text-secondary)' }}>
                      {formatDate(tx.dueDate)}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={tx.status} />
                    </td>
                  </tr>
                ))}
                {filteredRecent.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-6 text-center text-sm"
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
                      No recent transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
