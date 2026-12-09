import { Navigate, Outlet } from 'react-router-dom';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { useAuth } from '../hooks/useAuth.js';

export function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-theme-bg">
        <LoadingSpinner label="Verifying session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/role-select" replace />;
  }

  const userRole = user?.role?.toUpperCase();
  if (allowedRoles) {
    const allowedUpper = allowedRoles.map((r) => r.toUpperCase());
    const hasAccess =
      allowedUpper.includes(userRole) ||
      (allowedUpper.includes('LIBRARIAN') && userRole === 'ADMIN');

    if (!hasAccess) {
      return (
        <Navigate
          to={
            userRole === 'ADMIN'
              ? '/admin/dashboard'
              : userRole === 'LIBRARIAN'
                ? '/librarian/dashboard'
                : '/student/dashboard'
          }
          replace
        />
      );
    }
  }

  return <Outlet />;
}
