import {
  ArrowLeftRight,
  BarChart3,
  BookCopy,
  BookDown,
  BookMarked,
  BookOpen,
  BookOpenCheck,
  BookUp,
  BookmarkCheck,
  CalendarClock,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  QrCode,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ADMIN_NAV, LIBRARIAN_NAV, STUDENT_NAV } from '../data/navigation.js';
import { useAuth } from '../hooks/useAuth.js';
import { useTheme } from '../hooks/useTheme.js';

const ICON_MAP = {
  LayoutDashboard,
  QrCode,
  BookOpen,
  Users,
  BookUp,
  BookDown,
  BookCopy,
  CalendarClock,
  ArrowLeftRight,
  BookmarkCheck,
  BarChart3,
  Settings,
  ShieldCheck,
  BookMarked,
};

export function DashboardLayout() {
  const { user, isAdmin, isLibrarian, logout } = useAuth();
  const { isDark, toggleMode } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = isAdmin ? ADMIN_NAV : isLibrarian ? LIBRARIAN_NAV : STUDENT_NAV;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div
      className="flex min-h-screen"
      style={{
        backgroundColor: 'var(--color-background)',
        color: 'var(--color-text-primary)',
      }}
    >
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-64 flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          backgroundColor: 'var(--color-sidebar)',
          color: 'var(--color-sidebar-text)',
          borderRight: '1px solid var(--color-sidebar-border)',
        }}
      >
        <div
          className="flex h-16 items-center justify-between px-5"
          style={{ borderBottom: '1px solid var(--color-sidebar-border)' }}
        >
          <Link to="/" className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--color-sidebar-hover)',
                color: 'var(--color-sidebar-accent)',
                border: '1px solid var(--color-sidebar-border)',
              }}
            >
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div>
              <span
                className="font-display text-lg font-bold tracking-tight"
                style={{ color: 'var(--color-sidebar-text)' }}
              >
                SmartLib
              </span>
              <span
                className="block text-[10px] font-semibold uppercase tracking-widest"
                style={{ color: 'var(--color-sidebar-accent)' }}
              >
                {user?.role?.toLowerCase()} portal
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 lg:hidden"
            style={{ color: 'var(--color-sidebar-accent)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = ICON_MAP[item.icon] || BookOpen;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors"
                style={({ isActive }) =>
                  isActive
                    ? {
                        backgroundColor: 'var(--color-sidebar-hover)',
                        color: 'var(--color-sidebar-text)',
                        border: '1px solid var(--color-sidebar-border)',
                      }
                    : {
                        color: 'var(--color-sidebar-text)',
                        opacity: 0.78,
                      }
                }
              >
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={{ color: 'var(--color-sidebar-accent)' }}
                />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div
          className="p-4"
          style={{ borderTop: '1px solid var(--color-sidebar-border)' }}
        >
          <div
            className="mb-3 rounded-xl px-3.5 py-2.5"
            style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
          >
            <p
              className="truncate text-sm font-semibold"
              style={{ color: 'var(--color-sidebar-text)' }}
            >
              {user?.fullName || user?.name}
            </p>
            <p
              className="truncate text-xs opacity-75"
              style={{ color: 'var(--color-sidebar-text)' }}
            >
              {user?.studentId || user?.employeeId || user?.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition hover:opacity-90"
            style={{
              backgroundColor: 'var(--color-sidebar)',
              color: 'var(--color-sidebar-text)',
              border: '1px solid var(--color-sidebar-border)',
            }}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="no-print sticky top-0 z-20 flex h-16 items-center justify-between px-4 backdrop-blur-md lg:px-8"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl p-2 lg:hidden"
            style={{ color: 'var(--color-text-primary)' }}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div
            className="hidden text-xs font-medium sm:block"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Your Library. Smarter. Simpler.
          </div>

          <div className="ml-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleMode}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="rounded-xl p-2 transition hover:opacity-80"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-border)',
              }}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <span
              className="rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-accent-text)',
              }}
            >
              {isAdmin
                ? `Administrator • ${user?.employeeId || ''}`
                : isLibrarian
                  ? 'Librarian Desk'
                  : `Student • ${user?.studentId || ''}`}
            </span>
          </div>
        </header>

        <main className="animate-page-enter flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
