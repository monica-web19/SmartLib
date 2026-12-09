import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

export function StudentRegisterPage() {
  const { registerStudent } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    studentId: '',
    email: '',
    department: '',
    academicYear: '1st Year',
    contactNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
      await registerStudent({
        fullName: form.fullName,
        studentId: form.studentId,
        email: form.email,
        department: form.department,
        academicYear: form.academicYear,
        contactNumber: form.contactNumber,
        password: form.password,
      });
      toast.success('Student account created!');
      navigate('/student/dashboard', { replace: true });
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
          className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
          style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }}
        >
          Student Registration
        </span>
        <Link
          to="/role-select"
          className="text-xs font-medium hover:underline"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Switch role
        </Link>
      </div>

      <h2 className="font-display mt-3 text-2xl font-bold">Create Student Account</h2>
      <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
        Access the catalogue, reservations, and borrowing records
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
            <label className="block text-sm font-medium">Student ID *</label>
            <input
              name="studentId"
              required
              placeholder="STU2026099"
              value={form.studentId}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Academic Year *</label>
            <select
              name="academicYear"
              value={form.academicYear}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            >
              <option>1st Year</option>
              <option>2nd Year</option>
              <option>3rd Year</option>
              <option>4th Year</option>
              <option>Postgraduate</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium">College Email *</label>
          <input
            type="email"
            name="email"
            required
            placeholder="name@university.edu"
            value={form.email}
            onChange={handleChange}
            className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Department *</label>
          <input
            name="department"
            required
            placeholder="Computer Science & Engineering"
            value={form.department}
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
          className="bg-theme-primary w-full rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {submitting ? 'Creating Account...' : 'Create Student Account'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm" style={{ color: 'var(--color-text-secondary)' }}>
        Already registered?{' '}
        <Link
          to="/login/student"
          className="font-semibold hover:underline"
          style={{ color: 'var(--color-primary)' }}
        >
          Student Sign In
        </Link>
      </p>
    </div>
  );
}
