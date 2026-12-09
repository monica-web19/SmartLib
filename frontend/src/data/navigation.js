export const LIBRARIAN_NAV = [
  { label: 'Dashboard', path: '/librarian/dashboard', icon: 'LayoutDashboard' },
  { label: 'QR Scanner', path: '/librarian/scanner', icon: 'QrCode' },
  { label: 'Book Management', path: '/librarian/books', icon: 'BookOpen' },
  { label: 'Student Records', path: '/librarian/students', icon: 'Users' },
  { label: 'Issue Books', path: '/librarian/issue', icon: 'BookUp' },
  { label: 'Return Books', path: '/librarian/return', icon: 'BookDown' },
  { label: 'Issued Books', path: '/librarian/issued', icon: 'BookCopy' },
  { label: 'Due Dates', path: '/librarian/due-dates', icon: 'CalendarClock' },
  { label: 'Transaction History', path: '/librarian/transactions', icon: 'ArrowLeftRight' },
  { label: 'Reservations', path: '/librarian/reservations', icon: 'BookmarkCheck' },
  { label: 'Reports', path: '/librarian/reports', icon: 'BarChart3' },
  { label: 'Settings', path: '/librarian/settings', icon: 'Settings' },
];

export const ADMIN_NAV = [
  { label: 'Admin Approvals', path: '/admin/dashboard', icon: 'ShieldCheck' },
  ...LIBRARIAN_NAV.filter((item) => item.path !== '/librarian/settings'),
  { label: 'Settings', path: '/admin/settings', icon: 'Settings' },
];

export const STUDENT_NAV = [
  { label: 'Dashboard', path: '/student/dashboard', icon: 'LayoutDashboard' },
  { label: 'Book Catalogue', path: '/student/catalog', icon: 'BookOpen' },
  { label: 'My Borrowed Books', path: '/student/borrowings', icon: 'BookMarked' },
  { label: 'Profile & Settings', path: '/student/settings', icon: 'Settings' },
];
