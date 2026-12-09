import { Clock, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

export function LibrarianRegisterPage() {
  const { registerLibrarian } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    employeeId: '',
    email: '',
    contactNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedAccount, setSubmittedAccount] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const pendingLibrarian = await registerLibrarian({
        fullName: form.fullName,
        employeeId: form.employeeId,
        email: form.email,
        contactNumber: form.contactNumber,
        password: form.password,
      });
      setSubmittedAccount(pendingLibrarian);
      toast.success('Registration submitted for administrator verification.');
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedAccount) {
    return (
      <div className="py-4 text-center">
        <div
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: 'var(--color-warning-bg)',
            color: 'var(--color-warning-text)',
          }}
        >
          <Clock className="h-7 w-7" />
        </div>
        <h2 className="font-display mt-4 text-2xl font-bold">Verification Pending</h2>
        <p
          className="mt-2 text-sm leading-relaxed"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Thank you, <strong>{submittedAccount.fullName}</strong> ({submittedAccount.employeeId}).
          For campus security, new librarian accounts require administrator approval before
          issuing or modifying records.
        </p>
        <div
          className="mt-5 rounded-xl p-3.5 text-left text-xs"
          style={{
            backgroundColor: 'var(--color-warning-bg)',
            color: 'var(--color-warning-text)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div className="flex items-center gap-2 font-semibold">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            Status: Pending Administrator Approval
          </div>
          <p className="mt-1">
            You will receive confirmation at <strong>{submittedAccount.email}</strong> once
            approved.
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-2">
          <Link
            to="/login/librarian"
            className="bg-theme-sidebar rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            Back to Librarian Login
          </Link>
          <Link
            to="/"
            className="text-xs font-medium hover:underline"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="bg-theme-sidebar rounded-full px-2.5 py-0.5 text-xs font-semibold">
          Librarian Registration
        </span>
        <Link
          to="/role-select"
          className="text-xs font-medium hover:underline"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Switch role
        </Link>
      </div>

      <h2 className="font-display mt-3 text-2xl font-bold">Request Librarian Access</h2>
      <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
        New staff accounts remain pending until verified by the library administrator
      </p>

      {error && (
        <div
          className="mt-4 rounded-xl px-3.5 py-2.5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--color-danger-bg)',
            color: 'var(--color-danger-text)',
            border: '1px solid var(--color-border)',
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
        <div>
          <label className="block text-sm font-medium">Full Name *</label>
          <input
            name="fullName"
            required
            value={form.fullName}
            onChange={handleChange}
            className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium">Employee ID *</label>
            <input
              name="employeeId"
              required
              placeholder="LIB-2026-012"
              value={form.employeeId}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Contact Number *</label>
            <input
              name="contactNumber"
              required
              placeholder="+91 98765 43210"
              value={form.contactNumber}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium">Official Email *</label>
          <input
            type="email"
            name="email"
            required
            placeholder="staff@smartlib.edu"
            value={form.email}
            onChange={handleChange}
            className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium">Password *</label>
            <div className="relative mt-1">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                minLength={6}
                value={form.password}
                onChange={handleChange}
                className="w-full rounded-xl border py-2 pl-3 pr-9 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium">Confirm Password *</label>
            <input
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              required
              value={form.confirmPassword}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-theme-sidebar w-full rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : 'Submit Access Request'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm" style={{ color: 'var(--color-text-secondary)' }}>
        Already verified?{' '}
        <Link
          to="/login/librarian"
          className="font-semibold hover:underline"
          style={{ color: 'var(--color-primary)' }}
        >
          Librarian Sign In
        </Link>
      </p>
    </div>
  );
}
