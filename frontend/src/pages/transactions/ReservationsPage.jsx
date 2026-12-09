import { BookmarkCheck, Check, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { reservationService } from '../../services/reservationService.js';
import { formatDate } from '../../utils/formatters.js';

export function ReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReservations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await reservationService.getAllReservations();
      setReservations(res.data.reservations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReservations();
  }, [loadReservations]);

  const handleAction = async (id, status) => {
    try {
      await reservationService.updateStatus(id, status);
      toast.success(`Reservation marked as ${status}.`);
      loadReservations();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Reservations
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Manage student hold requests for currently unavailable titles
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading reservations..." />
      ) : error ? (
        <ErrorState
          title="Failed to load reservations"
          message={error}
          onRetry={loadReservations}
        />
      ) : reservations.length === 0 ? (
        <EmptyState
          icon={BookmarkCheck}
          title="No reservations"
          description="Student reservation requests for unavailable books appear here."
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
                  <th className="px-4 py-3">Book Title</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Requested On</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((res) => (
                  <tr key={res._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td className="px-4 py-3.5 font-semibold">{res.bookId?.title || '—'}</td>
                    <td className="px-4 py-3.5" style={{ color: 'var(--color-text-secondary)' }}>
                      {res.studentId?.fullName} ({res.studentId?.studentId})
                    </td>
                    <td className="px-4 py-3.5" style={{ color: 'var(--color-text-secondary)' }}>
                      {formatDate(res.reservationDate || res.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={res.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {res.status === 'ACTIVE' ? (
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleAction(res._id, 'FULFILLED')}
                            className="bg-theme-primary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Fulfill
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAction(res._id, 'CANCELLED')}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
                            style={{ border: '1px solid var(--color-border)' }}
                          >
                            <X className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                          Closed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
