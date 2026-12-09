import { ArrowLeft, BookmarkPlus, CheckCircle2, MapPin } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { bookService } from '../../services/bookService.js';
import { reservationService } from '../../services/reservationService.js';

export function StudentBookDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [alreadyReserved, setAlreadyReserved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reserving, setReserving] = useState(false);

  const loadBook = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [bookRes, resRes] = await Promise.all([
        bookService.getBookById(id),
        reservationService.getMyReservations(),
      ]);
      setData(bookRes.data);
      const active = (resRes.data.reservations || []).some(
        (r) => (r.bookId?._id || r.bookId) === id && r.status === 'ACTIVE'
      );
      setAlreadyReserved(active);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBook();
  }, [loadBook]);

  const handleReserve = async () => {
    setReserving(true);
    try {
      await reservationService.createReservation(id);
      setAlreadyReserved(true);
      toast.success('Reservation placed! You will be notified when a copy returns.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setReserving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading book details..." />;
  if (error) return <ErrorState title="Failed to load book" message={error} onRetry={loadBook} />;
  if (!data?.book) return null;

  const { book, copies = [] } = data;
  const availableCopies = copies.filter((c) => c.status === 'AVAILABLE').length;

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        to="/student/catalog"
        className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Catalogue
      </Link>

      <div className="theme-card overflow-hidden rounded-3xl shadow-xs">
        <div
          className="p-7"
          style={{
            backgroundColor: 'var(--color-sidebar)',
            color: 'var(--color-sidebar-text)',
          }}
        >
          <span
            className="rounded-lg px-2.5 py-1 text-xs font-medium"
            style={{
              backgroundColor: 'var(--color-sidebar-hover)',
              color: 'var(--color-sidebar-accent)',
            }}
          >
            {book.category}
          </span>
          <h1 className="font-display mt-3 text-2xl font-bold sm:text-3xl">{book.title}</h1>
          <p className="mt-1 text-sm opacity-85">by {book.author}</p>
        </div>

        <div className="space-y-5 p-7">
          <div
            className="grid grid-cols-1 gap-4 rounded-2xl p-4 sm:grid-cols-3"
            style={{ backgroundColor: 'var(--color-surface-secondary)' }}
          >
            <div>
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                Availability
              </p>
              <p
                className="mt-1 text-base font-bold"
                style={{
                  color:
                    availableCopies > 0
                      ? 'var(--color-success-text)'
                      : 'var(--color-warning-text)',
                }}
              >
                {availableCopies} of {copies.length} copies available
              </p>
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                Shelf Location
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-base font-semibold">
                <MapPin className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />
                {book.shelfLocation}
              </p>
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                ISBN
              </p>
              <p className="mt-1 font-mono text-sm font-semibold">{book.ISBN}</p>
            </div>
          </div>

          {book.description && (
            <div>
              <h2 className="text-sm font-semibold">Synopsis</h2>
              <p
                className="mt-1.5 text-sm leading-relaxed"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {book.description}
              </p>
            </div>
          )}

          <div className="pt-5" style={{ borderTop: '1px solid var(--color-border)' }}>
            {availableCopies > 0 ? (
              <div
                className="flex items-center gap-2 rounded-xl p-4 text-sm"
                style={{
                  backgroundColor: 'var(--color-success-bg)',
                  color: 'var(--color-success-text)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>
                  Copies are available at <strong>{book.shelfLocation}</strong>. Bring the book to
                  the librarian desk with your Student ID to check it out.
                </span>
              </div>
            ) : alreadyReserved ? (
              <div
                className="rounded-xl p-4 text-sm font-medium"
                style={{
                  backgroundColor: 'var(--color-warning-bg)',
                  color: 'var(--color-warning-text)',
                  border: '1px solid var(--color-border)',
                }}
              >
                You already have an active reservation for this title.
              </div>
            ) : (
              <button
                type="button"
                disabled={reserving}
                onClick={handleReserve}
                className="bg-theme-sidebar inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60"
              >
                <BookmarkPlus
                  className="h-4 w-4"
                  style={{ color: 'var(--color-sidebar-accent)' }}
                />
                {reserving ? 'Placing Reservation...' : 'Reserve This Title (All Copies Issued)'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
