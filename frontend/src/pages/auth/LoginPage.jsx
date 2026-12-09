import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

export function LoginPage({ role = 'student' }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const isLibrarian = role === 'librarian';

  const [form, setForm] = useState({ email: '', identifier: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email.trim() || !form.password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(role, {
        email: form.email.trim(),
        password: form.password,
        identifier: form.identifier.trim() || undefined,
      });
      toast.success(`Welcome back, ${user.fullName}`);
      const target =
        user.role === 'ADMIN'
          ? '/admin/dashboard'
          : isLibrarian
            ? '/librarian/dashboard'
            : '/student/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <span
          className="rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
          style={{
            backgroundColor: 'var(--color-accent)',
            color: 'var(--color-accent-text)',
          }}
        >
          {role} Sign In
        </span>
        <Link
          to="/role-select"
          className="text-xs font-medium hover:underline"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Switch role
        </Link>
      </div>

      <h2 className="font-display mt-3 text-2xl font-bold">
        {isLibrarian ? 'Librarian & Admin Login' : 'Student Portal Login'}
      </h2>
      <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
        {isLibrarian
          ? 'Sign in with your approved librarian or administrator credentials'
          : 'Sign in with your university email and Student ID'}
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

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium">
            {isLibrarian ? 'Official Email' : 'College Email'} *
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder={
              isLibrarian
                ? 'librarian1@smartlib.example.edu'
                : 'student001@smartlib.example.edu'
            }
            className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">
            {isLibrarian ? 'Employee ID' : 'Student ID'} *
          </label>
          <input
            type="text"
            required
            value={form.identifier}
            onChange={(e) => setForm({ ...form, identifier: e.target.value })}
            placeholder={isLibrarian ? 'LIB-DEMO-001' : 'STU-DEMO-001'}
            className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm uppercase focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Password *</label>
          <div className="relative mt-1">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full rounded-xl border py-2.5 pl-3.5 pr-10 text-sm focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-theme-primary w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm" style={{ color: 'var(--color-text-secondary)' }}>
        Don&apos;t have an account?{' '}
        <Link
          to={isLibrarian ? '/register/librarian' : '/register/student'}
          className="font-semibold hover:underline"
          style={{ color: 'var(--color-primary)' }}
        >
          Register here
        </Link>
      </p>
    </div>
  );
}
