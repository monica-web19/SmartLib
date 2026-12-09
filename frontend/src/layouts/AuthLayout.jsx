import { BookOpenCheck } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-4 py-10"
      style={{ backgroundColor: 'var(--color-background)' }}
    >
      <Link to="/" className="mb-7 flex items-center gap-3">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl shadow-sm"
          style={{
            backgroundColor: 'var(--color-sidebar)',
            color: 'var(--color-sidebar-accent)',
          }}
        >
          <BookOpenCheck className="h-6 w-6" />
        </div>
        <div>
          <h1
            className="font-display text-2xl font-bold tracking-tight"
            style={{ color: 'var(--color-text-primary)' }}
          >
            SmartLib
          </h1>
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Your Library. Smarter. Simpler.
          </p>
        </div>
      </Link>
      <div
        className="animate-page-enter w-full max-w-md rounded-2xl p-7 shadow-sm"
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          color: 'var(--color-text-primary)',
        }}
      >
        <Outlet />
      </div>
    </div>
  );
}
