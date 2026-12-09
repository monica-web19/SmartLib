import { ArrowRight, GraduationCap, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function RoleSelectPage() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-4 py-12"
      style={{
        backgroundColor: 'var(--color-background)',
        color: 'var(--color-text-primary)',
      }}
    >
      <div className="mb-10 text-center">
        <Link to="/" className="font-display text-3xl font-bold">
          SmartLib
        </Link>
        <h1 className="font-display mt-3 text-2xl font-bold sm:text-3xl">
          Choose how you want to continue
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Select your university role to sign in or create an account
        </p>
      </div>

      <div className="grid w-full max-w-3xl grid-cols-1 gap-6 md:grid-cols-2">
        {/* Student Role Card */}
        <div className="theme-card flex flex-col justify-between rounded-3xl p-7 shadow-xs hover:-translate-y-0.5 hover:shadow-md">
          <div>
            <div
              className="inline-flex rounded-2xl p-3.5"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-accent-text)',
              }}
            >
              <GraduationCap className="h-7 w-7" />
            </div>
            <h2 className="font-display mt-5 text-2xl font-bold">Student</h2>
            <p
              className="mt-2 text-sm leading-relaxed"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Browse the university catalogue, check real-time shelf availability, reserve books,
              and track due dates and fines.
            </p>
          </div>
          <div className="mt-7 flex flex-col gap-2.5">
            <Link
              to="/login/student"
              className="bg-theme-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition"
            >
              Student Sign In
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register/student"
              className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:opacity-85"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-border)',
              }}
            >
              Register as Student
            </Link>
          </div>
        </div>

        {/* Librarian Role Card */}
        <div
          className="flex flex-col justify-between rounded-3xl p-7 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          style={{
            backgroundColor: 'var(--color-sidebar)',
            color: 'var(--color-sidebar-text)',
            border: '1px solid var(--color-sidebar-border)',
          }}
        >
          <div>
            <div
              className="inline-flex rounded-2xl p-3.5"
              style={{
                backgroundColor: 'var(--color-sidebar-hover)',
                color: 'var(--color-sidebar-accent)',
              }}
            >
              <ShieldCheck className="h-7 w-7" />
            </div>
            <h2 className="font-display mt-5 text-2xl font-bold">Librarian</h2>
            <p className="mt-2 text-sm leading-relaxed opacity-80">
              Scan physical book QR codes, verify students, issue and return copies, manage
              catalogue inventory, and view reports.
            </p>
          </div>
          <div className="mt-7 flex flex-col gap-2.5">
            <Link
              to="/login/librarian"
              className="bg-theme-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition"
            >
              Librarian Sign In
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register/librarian"
              className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: 'var(--color-sidebar-hover)',
                color: 'var(--color-sidebar-text)',
                border: '1px solid var(--color-sidebar-border)',
              }}
            >
              Request Librarian Access
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
