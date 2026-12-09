import {
  ArrowRight,
  BookCheck,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Moon,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import heroPhoto from '../../assets/library-hero.jpg';
import { useTheme } from '../../hooks/useTheme.js';

const FEATURES = [
  {
    icon: QrCode,
    title: 'QR-Based Book Issue',
    desc: 'Every physical copy carries a unique QR code. Scan at the desk to verify and issue in seconds.',
  },
  {
    icon: RotateCcw,
    title: 'Quick Book Returns',
    desc: 'One scan closes the active loan, restores copy availability, and calculates overdue fines in ₹.',
  },
  {
    icon: Clock,
    title: 'Real-Time Availability',
    desc: 'Students and librarians see exact copy counts, shelf rack locations, and reservation queues.',
  },
  {
    icon: Users,
    title: 'Student Borrowing Records',
    desc: 'Complete audit trail of active loans, due-date countdowns, and verified student profiles.',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Scan the book QR code',
    desc: 'Use any webcam or mobile browser—or type the copy ID manually—to load the exact physical copy.',
  },
  {
    num: '02',
    title: 'Verify student details',
    desc: 'Confirm the student’s university ID, department, and active borrowing eligibility before checkout.',
  },
  {
    num: '03',
    title: 'Confirm issue or return',
    desc: 'Complete the transaction in one click with automatic due dates and transparent INR fine tracking.',
  },
];

export function LandingPage() {
  const { isDark, toggleMode } = useTheme();

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: 'var(--color-background)',
        color: 'var(--color-text-primary)',
      }}
    >
      {/* Top Navbar */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--color-sidebar)',
                color: 'var(--color-sidebar-accent)',
              }}
            >
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight">SmartLib</span>
          </Link>

          <nav
            className="hidden items-center gap-7 text-sm font-medium md:flex"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <a href="#home" className="hover:opacity-80">
              Home
            </a>
            <a href="#features" className="hover:opacity-80">
              Features
            </a>
            <a href="#how-it-works" className="hover:opacity-80">
              How It Works
            </a>
            <a href="#about" className="hover:opacity-80">
              About
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleMode}
              aria-label="Toggle light or dark mode"
              className="rounded-xl p-2 transition hover:opacity-80"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-border)',
              }}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/role-select"
              className="rounded-xl px-3.5 py-2 text-sm font-semibold transition hover:opacity-80"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Sign In
            </Link>
            <Link
              to="/role-select"
              className="bg-theme-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold shadow-xs transition"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-accent-text)',
                border: '1px solid var(--color-border)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              University QR Library Platform
            </span>
            <h1 className="font-display mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Your Library.{' '}
              <span className="italic" style={{ color: 'var(--color-primary)' }}>
                Smarter. Simpler.
              </span>
            </h1>
            <p
              className="mt-5 max-w-xl text-base leading-relaxed sm:text-lg"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Replace slow barcode registers and manual spreadsheets with QR-coded physical book
              tracking, instant student verification, and effortless issue-and-return workflows.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/role-select"
                className="bg-theme-sidebar inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold shadow-sm transition hover:opacity-95"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition hover:opacity-85"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-text-primary)',
                  border: '1px solid var(--color-border)',
                }}
              >
                See How It Works
              </a>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div
              className="overflow-hidden rounded-3xl shadow-lg"
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
              }}
            >
              <img
                src={heroPhoto}
                alt="Modern university library reading room"
                className="h-[340px] w-full object-cover sm:h-[420px]"
              />
            </div>

            <div
              className="absolute -bottom-5 left-4 rounded-2xl p-4 shadow-lg backdrop-blur-xs sm:left-6"
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
              }}
            >
              <p
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                Active Physical Copies
              </p>
              <p className="mt-1 text-2xl font-bold">12,480+</p>
              <p className="mt-0.5 text-xs font-medium" style={{ color: 'var(--color-primary)' }}>
                98.4% QR-tracked
              </p>
            </div>

            <div
              className="absolute -top-4 right-4 hidden rounded-2xl p-4 shadow-lg sm:block"
              style={{
                backgroundColor: 'var(--color-sidebar)',
                color: 'var(--color-sidebar-text)',
                border: '1px solid var(--color-sidebar-border)',
              }}
            >
              <div
                className="flex items-center gap-2 text-xs font-medium"
                style={{ color: 'var(--color-sidebar-accent)' }}
              >
                <BookCheck className="h-4 w-4" />
                Avg. Checkout Time
              </div>
              <p className="mt-1 text-xl font-bold">4.2 Seconds</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="py-16"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold">
              Built for modern campus circulation desks
            </h2>
            <p className="mt-2 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              Everything librarians and students need in one cohesive, distraction-free workspace.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl p-6 transition hover:-translate-y-0.5 hover:shadow-sm"
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div
                    className="inline-flex rounded-xl p-3"
                    style={{
                      backgroundColor: 'var(--color-accent)',
                      color: 'var(--color-accent-text)',
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                  <p
                    className="mt-2 text-sm leading-relaxed"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="py-16"
        style={{
          backgroundColor: 'var(--color-background)',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold">How It Works</h2>
            <p className="mt-2 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              Three simple steps from shelf to student hands.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.num} className="theme-card rounded-2xl p-7 shadow-xs">
                <span
                  className="font-display text-3xl font-bold"
                  style={{ color: 'var(--color-primary)' }}
                >
                  {step.num}
                </span>
                <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits / About */}
      <section
        id="about"
        className="py-16"
        style={{
          backgroundColor: 'var(--color-sidebar)',
          color: 'var(--color-sidebar-text)',
          borderTop: '1px solid var(--color-sidebar-border)',
        }}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <h2 className="font-display text-3xl font-bold">
              Why universities switch to SmartLib
            </h2>
            <p className="mt-3 text-sm leading-relaxed opacity-80">
              Designed for accuracy, accountability, and speed across multi-copy university
              collections.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                'Copy-level QR tracking prevents double-issuing physical books.',
                'Librarian verification ensures only authorized students borrow.',
                'Automated ₹ fine calculation with configurable grace periods.',
                'Separate portals for librarians and students.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: 'var(--color-sidebar-accent)' }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="rounded-3xl p-8"
            style={{
              backgroundColor: 'var(--color-sidebar-hover)',
              border: '1px solid var(--color-sidebar-border)',
            }}
          >
            <div className="flex items-center gap-3">
              <ShieldCheck
                className="h-7 w-7"
                style={{ color: 'var(--color-sidebar-accent)' }}
              />
              <h3 className="font-display text-2xl font-bold">Ready to explore SmartLib?</h3>
            </div>
            <p className="mt-3 text-sm opacity-80">
              Launch the interactive Student or Librarian demo portal immediately—no setup
              required.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/role-select"
                className="bg-theme-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition"
              >
                Choose Your Role
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="py-10"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-display text-lg font-bold">SmartLib</span>
            <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              Your Library. Smarter. Simpler. • Central University Library Platform
            </p>
          </div>
          <div
            className="flex flex-wrap gap-6 text-xs"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <span>support@smartlib.edu</span>
            <span>+91 11 2659 7135</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
