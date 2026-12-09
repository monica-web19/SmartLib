import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { bookService } from '../../services/bookService.js';
import { Modal } from '../common/Modal.jsx';

const EMPTY_FORM = {
  title: '',
  author: '',
  ISBN: '',
  category: 'Computer Science',
  publisher: '',
  publicationYear: new Date().getFullYear(),
  shelfLocation: 'Rack A-01',
  description: '',
  initialCopies: 2,
};

export function BookFormModal({ isOpen, onClose, onSuccess, editingBook = null }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingBook) {
      setForm({
        title: editingBook.title || '',
        author: editingBook.author || '',
        ISBN: editingBook.ISBN || '',
        category: editingBook.category || 'Computer Science',
        publisher: editingBook.publisher || '',
        publicationYear: editingBook.publicationYear || new Date().getFullYear(),
        shelfLocation: editingBook.shelfLocation || 'Rack A-01',
        description: editingBook.description || '',
        initialCopies: 1,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingBook, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingBook) {
        const { initialCopies: _ignore, ...updates } = form;
        await bookService.updateBook(editingBook._id, {
          ...updates,
          publicationYear: Number(updates.publicationYear),
        });
        toast.success('Book details updated.');
      } else {
        await bookService.createBook({
          ...form,
          publicationYear: Number(form.publicationYear),
          initialCopies: Number(form.initialCopies),
        });
        toast.success(
          `Book added with ${form.initialCopies} QR-coded physical copy/copies.`
        );
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingBook ? 'Edit Book Details' : 'Add New Book Title'}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium">Title *</label>
            <input
              name="title"
              required
              value={form.title}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Author *</label>
            <input
              name="author"
              required
              value={form.author}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">ISBN *</label>
            <input
              name="ISBN"
              required
              value={form.ISBN}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Category *</label>
            <input
              name="category"
              required
              value={form.category}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Shelf / Rack Location</label>
            <input
              name="shelfLocation"
              value={form.shelfLocation}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Publisher</label>
            <input
              name="publisher"
              value={form.publisher}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Publication Year</label>
            <input
              type="number"
              name="publicationYear"
              min={1800}
              max={2100}
              value={form.publicationYear}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            />
          </div>
          {!editingBook && (
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium">
                Initial Physical Copies (Each gets a unique QR code) *
              </label>
              <input
                type="number"
                name="initialCopies"
                min={1}
                max={25}
                required
                value={form.initialCopies}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium">Description</label>
          <textarea
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
          />
        </div>

        <div
          className="flex justify-end gap-2.5 pt-4"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm font-medium"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              border: '1px solid var(--color-border)',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="bg-theme-primary rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60"
          >
            {submitting
              ? 'Saving...'
              : editingBook
                ? 'Save Changes'
                : 'Create Book & Generate QR'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
