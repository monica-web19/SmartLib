import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage.jsx';
import { LibrarianRegisterPage } from '../pages/auth/LibrarianRegisterPage.jsx';
import { LoginPage } from '../pages/auth/LoginPage.jsx';
import { RoleSelectPage } from '../pages/auth/RoleSelectPage.jsx';
import { StudentRegisterPage } from '../pages/auth/StudentRegisterPage.jsx';
import { BookDetailPage } from '../pages/books/BookDetailPage.jsx';
import { BooksPage } from '../pages/books/BooksPage.jsx';
import { DashboardPage } from '../pages/dashboard/DashboardPage.jsx';
import { LandingPage } from '../pages/public/LandingPage.jsx';
import { ReportsPage } from '../pages/reports/ReportsPage.jsx';
import { SettingsPage } from '../pages/settings/SettingsPage.jsx';
import { MyBorrowingsPage } from '../pages/student/MyBorrowingsPage.jsx';
import { StudentBookDetailPage } from '../pages/student/StudentBookDetailPage.jsx';
import { StudentCatalogPage } from '../pages/student/StudentCatalogPage.jsx';
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage.jsx';
import { StudentsPage } from '../pages/students/StudentsPage.jsx';
import { CirculationListPage } from '../pages/transactions/CirculationListPage.jsx';
import { IssueBookPage } from '../pages/transactions/IssueBookPage.jsx';
import { ReservationsPage } from '../pages/transactions/ReservationsPage.jsx';
import { ReturnBookPage } from '../pages/transactions/ReturnBookPage.jsx';
import { ScannerPage } from '../pages/transactions/ScannerPage.jsx';
import { ProtectedRoute } from './ProtectedRoute.jsx';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Landing & Role Selection */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/role-select" element={<RoleSelectPage />} />

      {/* Auth Flows */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Navigate to="/role-select" replace />} />
        <Route path="/login/student" element={<LoginPage role="student" />} />
        <Route path="/login/librarian" element={<LoginPage role="librarian" />} />
        <Route path="/register" element={<Navigate to="/role-select" replace />} />
        <Route path="/register/student" element={<StudentRegisterPage />} />
        <Route path="/register/librarian" element={<LibrarianRegisterPage />} />
      </Route>

      {/* Admin Portal */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* Librarian Portal */}
      <Route element={<ProtectedRoute allowedRoles={['librarian']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/librarian/dashboard" element={<DashboardPage />} />
          <Route path="/librarian/scanner" element={<ScannerPage />} />
          <Route path="/librarian/books" element={<BooksPage />} />
          <Route path="/librarian/books/:id" element={<BookDetailPage />} />
          <Route path="/librarian/students" element={<StudentsPage />} />
          <Route path="/librarian/issue" element={<IssueBookPage />} />
          <Route path="/librarian/return" element={<ReturnBookPage />} />
          <Route
            path="/librarian/issued"
            element={
              <CirculationListPage
                title="Issued Books"
                subtitle="Currently checked-out physical copies and due dates"
                defaultFilter="active"
              />
            }
          />
          <Route
            path="/librarian/due-dates"
            element={
              <CirculationListPage
                title="Due Dates & Overdue"
                subtitle="Monitor upcoming due dates and overdue fines in ₹"
                defaultFilter="overdue"
              />
            }
          />
          <Route
            path="/librarian/transactions"
            element={
              <CirculationListPage
                title="Transaction History"
                subtitle="Complete audit log of all issued, overdue, and returned copies"
                defaultFilter="all"
              />
            }
          />
          <Route path="/librarian/reservations" element={<ReservationsPage />} />
          <Route path="/librarian/reports" element={<ReportsPage />} />
          <Route path="/librarian/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* Student Portal */}
      <Route element={<ProtectedRoute allowedRoles={['student']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/student/dashboard" element={<StudentDashboardPage />} />
          <Route path="/student/catalog" element={<StudentCatalogPage />} />
          <Route path="/student/catalog/:id" element={<StudentBookDetailPage />} />
          <Route path="/student/borrowings" element={<MyBorrowingsPage />} />
          <Route path="/student/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
