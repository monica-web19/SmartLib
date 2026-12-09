import { ArrowLeft, Plus, Printer } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { QrLabelCard } from '../../components/qr/QrLabelCard.jsx';
import { bookService } from '../../services/bookService.js';

export function BookDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copyCount, setCopyCount] = useState(1);
  const [adding, setAdding] = useState(false);

  const loadBook = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookService.getBookById(id);
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBook();
  }, [loadBook]);

  const handleAddCopies = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
      await bookService.addCopies(id, { count: Number(copyCount) });
      toast.success(`Generated ${copyCount} new QR-coded physical copy/copies.`);
      setCopyCount(1);
      loadBook();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading book details..." />;
  if (error) return <ErrorState title="Failed to load book" message={error} onRetry={loadBook} />;
  if (!data?.book) return null;

  const { book, copies = [] } = data;

  return (
    <div className="space-y-6">
      <div className="no-print flex items-center justify-between gap-4">
        <Link
          to="/librarian/books"
          className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Book Management
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition hover:opacity-85"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
          }}
        >
          <Printer className="h-4 w-4" />
          Print All QR Labels
        </button>
      </div>

      <div className="theme-card rounded-2xl p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span
              className="rounded-lg px-2.5 py-1 text-xs font-semibold"
              style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }}
            >
              {book.category}
            </span>
            <h1 className="font-display mt-3 text-2xl font-bold sm:text-3xl">{book.title}</h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              by {book.author}
            </p>
          </div>
          <div
            className="rounded-xl px-4 py-3 text-right text-xs"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <p
              className="font-mono font-semibold"
              style={{ color: 'var(--color-text-primary)' }}
            >
              ISBN: {book.ISBN}
            </p>
            <p className="mt-1">Shelf: {book.shelfLocation}</p>
            {book.publisher && (
              <p className="mt-1">
                {book.publisher} ({book.publicationYear})
              </p>
            )}
          </div>
        </div>
        {book.description && (
          <p
            className="mt-4 text-sm leading-relaxed"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {book.description}
          </p>
        )}
      </div>

      <div className="space-y-4">
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">
            Physical Copies & Unique QR Codes ({copies.length})
          </h2>

          <form onSubmit={handleAddCopies} className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={20}
              value={copyCount}
              onChange={(e) => setCopyCount(e.target.value)}
              className="w-20 rounded-xl border px-3 py-1.5 text-sm"
            />
            <button
              type="submit"
              disabled={adding}
              className="bg-theme-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {adding ? 'Generating...' : 'Add Physical Copies'}
            </button>
          </form>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {copies.map((copy) => (
            <QrLabelCard key={copy._id} copy={copy} bookTitle={book.title} />
          ))}
        </div>
      </div>
    </div>
  );
}
