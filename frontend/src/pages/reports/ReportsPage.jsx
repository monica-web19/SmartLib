import { AlertTriangle, BookCopy, BookOpen, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { StatCard } from '../../components/common/StatCard.jsx';
import { useTheme } from '../../hooks/useTheme.js';
import { reportService } from '../../services/reportService.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

export function ReportsPage() {
  const { tokens } = useTheme();
  const [dashboard, setDashboard] = useState(null);
  const [overdueReport, setOverdueReport] = useState([]);
  const [studentActivity, setStudentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, overdueRes, studentRes] = await Promise.all([
        reportService.getDashboard(),
        reportService.getOverdue(),
        reportService.getStudentsActivity(),
      ]);
      setDashboard(dashRes.data);
      setOverdueReport(overdueRes.data?.overdue || []);
      setStudentActivity(studentRes.data?.students || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  if (loading) return <LoadingSpinner label="Loading reports..." />;
  if (error) return <ErrorState title="Failed to load reports" message={error} onRetry={loadReports} />;

  const metrics = dashboard?.metrics || {};
  const availableCount = metrics.availableCopies ?? 0;
  const issuedCount = metrics.issuedCopies ?? 0;

  const availabilityPie = [
    { name: 'Available', value: availableCount, color: tokens.chartPrimary },
    { name: 'Issued', value: issuedCount, color: tokens.warning },
  ];

  const tooltipStyle = {
    backgroundColor: tokens.surface,
    borderColor: tokens.border,
    color: tokens.textPrimary,
    borderRadius: '12px',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Library Reports & Analytics
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Inventory utilization, overdue fines, and student borrowing insights
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Book Titles" value={metrics.totalBooks ?? 0} icon={BookOpen} accent="forest" />
        <StatCard
          title="Physical Copies"
          value={metrics.totalCopies ?? 0}
          icon={BookCopy}
          accent="primary"
        />
        <StatCard
          title="Overdue Loans"
          value={overdueReport.length}
          icon={AlertTriangle}
          accent="rose"
        />
        <StatCard
          title="Active Students"
          value={metrics.totalStudents ?? 0}
          icon={Users}
          accent="slate"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="theme-card rounded-2xl p-6 shadow-xs">
          <h2 className="text-base font-semibold">Available vs Issued Copies</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={availabilityPie}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {availabilityPie.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div
            className="flex justify-center gap-6 text-xs font-medium"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <span className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: tokens.chartPrimary }}
              />
              Available ({availableCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: tokens.warning }}
              />
              Issued ({issuedCount})
            </span>
          </div>
        </div>

        <div className="theme-card rounded-2xl p-6 shadow-xs">
          <h2 className="text-base font-semibold">Monthly Transaction Trends</h2>
          <div className="mt-4 h-72">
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
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="theme-card rounded-2xl p-6 shadow-xs">
          <h2 className="mb-4 text-base font-semibold">Overdue Report</h2>
          {overdueReport.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              No overdue books.
            </p>
          ) : (
            <div className="space-y-3">
              {overdueReport.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between rounded-xl p-3.5 text-sm"
                  style={{
                    backgroundColor: 'var(--color-danger-bg)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div>
                    <p className="font-semibold">{item.bookId?.title}</p>
                    <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                      {item.studentId?.fullName} • Due {formatDate(item.dueDate)} (
                      {item.overdueDays}d overdue)
                    </p>
                  </div>
                  <span className="font-bold" style={{ color: 'var(--color-danger-text)' }}>
                    {formatCurrency(item.fineAmount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="theme-card rounded-2xl p-6 shadow-xs">
          <h2 className="mb-4 text-base font-semibold">Student Borrowing Activity</h2>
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
                  <th className="py-2 pr-3">Student</th>
                  <th className="py-2 pr-3">Active</th>
                  <th className="py-2">Total Borrows</th>
                </tr>
              </thead>
              <tbody>
                {studentActivity.map((st) => (
                  <tr
                    key={st._id || st.studentId}
                    style={{ borderBottom: '1px solid var(--color-border)' }}
                  >
                    <td className="py-2.5 pr-3">
                      <p className="font-medium">{st.fullName}</p>
                      <p
                        className="font-mono text-xs"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {st.studentId}
                      </p>
                    </td>
                    <td className="py-2.5 pr-3" style={{ color: 'var(--color-text-secondary)' }}>
                      {st.activeBorrows}
                    </td>
                    <td className="py-2.5 font-semibold" style={{ color: 'var(--color-primary)' }}>
                      {st.totalBorrows}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
