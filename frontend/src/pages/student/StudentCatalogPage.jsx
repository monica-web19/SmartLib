import { BookOpen, LayoutGrid, List, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { SkeletonCard } from '../../components/common/SkeletonCard.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { bookService } from '../../services/bookService.js';

export function StudentCatalogPage() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Library Catalogue
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Explore university books, check shelf locations, and reserve unavailable titles
        </p>
      </div>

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
            placeholder="Search by title, author, or ISBN..."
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
            <option value="all">All Books</option>
            <option value="available">Available Now</option>
            <option value="unavailable">Currently Out (Reservable)</option>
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
              aria-label="List view"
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
        <ErrorState title="Failed to load catalogue" message={error} onRetry={fetchBooks} />
      ) : books.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No books match your search"
          description="Try clearing filters to view the full university collection."
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <Link
              key={book._id}
              to={`/student/catalog/${book._id}`}
              className="theme-card group flex flex-col justify-between overflow-hidden rounded-2xl shadow-xs hover:-translate-y-0.5 hover:shadow-md"
            >
              <div
                className="p-5"
                style={{
                  backgroundColor: 'var(--color-sidebar)',
                  color: 'var(--color-sidebar-text)',
                }}
              >
                <span
                  className="rounded-md px-2 py-0.5 text-[11px] font-medium"
                  style={{
                    backgroundColor: 'var(--color-sidebar-hover)',
                    color: 'var(--color-sidebar-accent)',
                  }}
                >
                  {book.category}
                </span>
                <h3 className="font-display mt-3 text-lg font-bold leading-snug">{book.title}</h3>
                <p className="mt-1 text-xs opacity-80">{book.author}</p>
              </div>
              <div className="flex items-center justify-between p-4 text-xs">
                <span style={{ color: 'var(--color-text-secondary)' }}>
                  Shelf: {book.shelfLocation}
                </span>
                <span
                  className="font-semibold"
                  style={{
                    color:
                      book.availableCopies > 0
                        ? 'var(--color-success-text)'
                        : 'var(--color-warning-text)',
                  }}
                >
                  {book.availableCopies > 0
                    ? `${book.availableCopies} available`
                    : 'All issued (Reserve)'}
                </span>
              </div>
            </Link>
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
                  <th className="px-4 py-3">Title & Author</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Shelf</th>
                  <th className="px-4 py-3">Availability</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr
                    key={book._id}
                    style={{ borderBottom: '1px solid var(--color-border)' }}
                  >
                    <td className="px-4 py-3.5">
                      <Link
                        to={`/student/catalog/${book._id}`}
                        className="font-semibold hover:underline"
                      >
                        {book.title}
                      </Link>
                      <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                        {book.author}
                      </p>
                    </td>
                    <td className="px-4 py-3.5" style={{ color: 'var(--color-text-secondary)' }}>
                      {book.category}
                    </td>
                    <td className="px-4 py-3.5" style={{ color: 'var(--color-text-secondary)' }}>
                      {book.shelfLocation}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className="text-xs font-semibold"
                        style={{
                          color:
                            book.availableCopies > 0
                              ? 'var(--color-success-text)'
                              : 'var(--color-warning-text)',
                        }}
                      >
                        {book.availableCopies} / {book.totalCopies} available
                      </span>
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
