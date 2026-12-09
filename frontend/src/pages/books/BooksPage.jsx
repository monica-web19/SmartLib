import { BookOpen, Edit3, LayoutGrid, List, Plus, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { BookFormModal } from '../../components/books/BookFormModal.jsx';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { SkeletonCard } from '../../components/common/SkeletonCard.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { bookService } from '../../services/bookService.js';

export function BooksPage() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookService.getBooks({
        search: debouncedSearch,
        category,
        availability,
      });
      setBooks(res.data.books || []);
      setCategories(res.data.categories || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, availability]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await bookService.deleteBook(deleteTarget._id);
      toast.success(`"${deleteTarget.title}" deleted.`);
      fetchBooks();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Book Management
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Manage titles, multi-copy inventory, and unique QR labels
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingBook(null);
            setModalOpen(true);
          }}
          className="bg-theme-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition"
        >
          <Plus className="h-4 w-4" />
          Add New Book
        </button>
      </div>

      {/* Filters & View Toggle */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--color-text-secondary)' }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, author, ISBN, or Book ID..."
            className="w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border px-3 py-2.5 text-sm"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="rounded-xl border px-3 py-2.5 text-sm"
          >
            <option value="all">All Availability</option>
            <option value="available">Available Now</option>
            <option value="unavailable">All Copies Issued</option>
          </select>
          <div
            className="flex rounded-xl p-1"
            style={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className="rounded-lg p-1.5"
              style={
                viewMode === 'grid'
                  ? { backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }
                  : { color: 'var(--color-text-secondary)' }
              }
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className="rounded-lg p-1.5"
              style={
                viewMode === 'table'
                  ? { backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }
                  : { color: 'var(--color-text-secondary)' }
              }
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <SkeletonCard count={6} />
      ) : error ? (
        <ErrorState title="Failed to load books" message={error} onRetry={fetchBooks} />
      ) : books.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No matching books"
          description="Try clearing filters or add a new book title."
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {books.map((book) => (
            <div
              key={book._id}
              className="theme-card flex flex-col justify-between rounded-2xl p-5 shadow-xs hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="rounded-lg px-2.5 py-1 text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--color-accent)',
                      color: 'var(--color-accent-text)',
                    }}
                  >
                    {book.category}
                  </span>
                  <span
                    className="font-mono text-xs"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {book.bookCode || '—'}
                  </span>
                </div>
                <Link
                  to={`/librarian/books/${book._id}`}
                  className="mt-3 block text-lg font-semibold hover:underline"
                >
                  {book.title}
                </Link>
                <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  {book.author}
                </p>
                <p
                  className="mt-2 font-mono text-xs"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  ISBN {book.ISBN}
                </p>
              </div>

              <div
                className="mt-5 flex items-center justify-between pt-3.5"
                style={{ borderTop: '1px solid var(--color-border)' }}
              >
                <div className="text-xs">
                  <span className="block" style={{ color: 'var(--color-text-secondary)' }}>
                    {book.shelfLocation}
                  </span>
                  <span
                    className="font-semibold"
                    style={{
                      color:
                        book.availableCopies > 0
                          ? 'var(--color-success-text)'
                          : 'var(--color-danger-text)',
                    }}
                  >
                    {book.availableCopies} / {book.totalCopies} available
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Link
                    to={`/librarian/books/${book._id}`}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold transition hover:opacity-85"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    QR & Copies
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBook(book);
                      setModalOpen(true);
                    }}
                    title="Edit book"
                    className="rounded-lg p-1.5 transition hover:opacity-80"
                    style={{
                      border: '1px solid var(--color-border)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(book)}
                    title="Delete book"
                    className="rounded-lg p-1.5 transition hover:opacity-80"
                    style={{
                      border: '1px solid var(--color-border)',
                      color: 'var(--color-danger-text)',
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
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
                  <th className="px-4 py-3">Book</th>
                  <th className="px-4 py-3">ISBN</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Shelf</th>
                  <th className="px-4 py-3">Copies</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr
                    key={book._id}
                    style={{ borderBottom: '1px solid var(--color-border)' }}
                  >
                    <td className="px-4 py-3">
                      <Link
                        to={`/librarian/books/${book._id}`}
                        className="font-semibold hover:underline"
                      >
                        {book.title}
                      </Link>
                      <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                        {book.author}
                      </p>
                    </td>
                    <td
                      className="px-4 py-3 font-mono text-xs"
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
                      {book.ISBN}
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--color-text-secondary)' }}>
                      {book.category}
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--color-text-secondary)' }}>
                      {book.shelfLocation}
                    </td>
                    <td className="px-4 py-3 font-semibold" style={{ color: 'var(--color-primary)' }}>
                      {book.availableCopies} / {book.totalCopies}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/librarian/books/${book._id}`}
                          className="rounded-lg px-2.5 py-1 text-xs font-medium"
                          style={{ border: '1px solid var(--color-border)' }}
                        >
                          Copies
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBook(book);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-1.5"
                          style={{ border: '1px solid var(--color-border)' }}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(book)}
                          className="rounded-lg p-1.5"
                          style={{
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-danger-text)',
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <BookFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchBooks}
        editingBook={editingBook}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Book Title"
        message={`Are you sure you want to remove "${deleteTarget?.title}" and all its non-issued physical copies?`}
        confirmLabel="Delete Book"
      />
    </div>
  );
}
