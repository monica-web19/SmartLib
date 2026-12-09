import { CheckCircle2, Clock, ShieldCheck, UserCheck, Users, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { StatCard } from '../../components/common/StatCard.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { adminService } from '../../services/adminService.js';
import { formatDate } from '../../utils/formatters.js';

export function AdminDashboardPage() {
  const [tab, setTab] = useState('pending');
  const [librarians, setLibrarians] = useState([]);
  const [counts, setCounts] = useState({
    totalLibrarians: 0,
    pendingCount: 0,
    approvedCount: 0,
    rejectedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const loadLibrarians = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res =
        tab === 'pending'
          ? await adminService.getPendingLibrarians()
          : await adminService.getLibrarians();
      setLibrarians(res.data?.librarians || []);
      if (res.data?.counts) {
        setCounts(res.data.counts);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    loadLibrarians();
  }, [loadLibrarians]);

  const handleConfirmStatusChange = async () => {
    if (!confirmAction) return;
    const { librarian, nextStatus } = confirmAction;
    setProcessingId(librarian._id);
    try {
      await adminService.updateLibrarianStatus(librarian._id, nextStatus);
      toast.success(
        `${librarian.fullName} (${librarian.employeeId}) ${
          nextStatus === 'APPROVED' ? 'approved' : 'rejected'
        }.`
      );
      await loadLibrarians();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--color-accent)',
              color: 'var(--color-accent-text)',
            }}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Administrator Governance
          </span>
        </div>
        <h1 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          Librarian Approval Dashboard
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Review, approve, or reject staff registration requests before granting library access
        </p>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Librarians"
          value={counts.totalLibrarians}
          icon={Users}
          accent="forest"
        />
        <StatCard
          title="Pending Approvals"
          value={counts.pendingCount}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Approved Librarians"
          value={counts.approvedCount}
          icon={UserCheck}
          accent="primary"
        />
      </div>

      {/* Tab Switcher */}
      <div
        className="inline-flex gap-1.5 rounded-xl p-1"
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
        }}
      >
        <button
          type="button"
          onClick={() => setTab('pending')}
          className="rounded-lg px-4 py-2 text-xs font-semibold transition"
          style={
            tab === 'pending'
              ? {
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-primary-foreground)',
                }
              : { color: 'var(--color-text-secondary)' }
          }
        >
          Pending Requests ({counts.pendingCount})
        </button>
        <button
          type="button"
          onClick={() => setTab('all')}
          className="rounded-lg px-4 py-2 text-xs font-semibold transition"
          style={
            tab === 'all'
              ? {
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-primary-foreground)',
                }
              : { color: 'var(--color-text-secondary)' }
          }
        >
          All Librarians ({counts.totalLibrarians})
        </button>
      </div>

      {/* Requests Table */}
      {loading ? (
        <LoadingSpinner label="Loading librarian records..." />
      ) : error ? (
        <ErrorState title="Failed to load librarians" message={error} onRetry={loadLibrarians} />
      ) : librarians.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={tab === 'pending' ? 'No pending librarian requests' : 'No librarians found'}
          description={
            tab === 'pending'
              ? 'All librarian registration requests have been reviewed.'
              : 'Registered librarian accounts will appear here.'
          }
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
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Employee ID</th>
                  <th className="px-4 py-3">Official Email</th>
                  <th className="px-4 py-3">Registration Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {librarians.map((lib) => {
                  const isBusy = processingId === lib._id;
                  const statusLabel =
                    lib.accountStatus === 'ACTIVE' ? 'Approved' : lib.accountStatus;
                  return (
                    <tr
                      key={lib._id}
                      style={{ borderBottom: '1px solid var(--color-border)' }}
                    >
                      <td className="px-4 py-3.5 font-semibold">{lib.fullName}</td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold">
                        {lib.employeeId || '—'}
                      </td>
                      <td className="px-4 py-3.5" style={{ color: 'var(--color-text-secondary)' }}>
                        {lib.email}
                      </td>
                      <td className="px-4 py-3.5" style={{ color: 'var(--color-text-secondary)' }}>
                        {formatDate(lib.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={lib.accountStatus === 'ACTIVE' ? 'verified' : lib.accountStatus}
                          label={statusLabel}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          {lib.accountStatus !== 'ACTIVE' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                setConfirmAction({ librarian: lib, nextStatus: 'APPROVED' })
                              }
                              className="bg-theme-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </button>
                          )}
                          {lib.accountStatus !== 'REJECTED' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                setConfirmAction({ librarian: lib, nextStatus: 'REJECTED' })
                              }
                              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition hover:opacity-85 disabled:opacity-50"
                              style={{
                                backgroundColor: 'var(--color-danger-bg)',
                                color: 'var(--color-danger-text)',
                                border: '1px solid var(--color-border)',
                              }}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmStatusChange}
        title={
          confirmAction?.nextStatus === 'APPROVED'
            ? 'Approve Librarian Account'
            : 'Reject Librarian Account'
        }
        message={
          confirmAction?.nextStatus === 'APPROVED'
            ? `Approve ${confirmAction?.librarian?.fullName} (${confirmAction?.librarian?.employeeId})? They will be able to log in and perform librarian operations.`
            : `Reject ${confirmAction?.librarian?.fullName} (${confirmAction?.librarian?.employeeId})? They will not be able to log in.`
        }
        confirmLabel={
          confirmAction?.nextStatus === 'APPROVED' ? 'Confirm Approval' : 'Confirm Rejection'
        }
        danger={confirmAction?.nextStatus === 'REJECTED'}
      />
    </div>
  );
}
