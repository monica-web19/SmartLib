import { CheckCircle, Eye, Search, ShieldOff, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { studentService } from '../../services/studentService.js';
import { formatDate } from '../../utils/formatters.js';

export function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentService.getStudents({
        search: debouncedSearch,
        accountStatus: statusFilter,
      });
      setStudents(res.data.students || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleToggle = async (student) => {
    const nextStatus = student.accountStatus === 'ACTIVE' ? 'PENDING' : 'ACTIVE';
    try {
      await studentService.updateStudent(student._id, { accountStatus: nextStatus });
      toast.success(
        `${student.fullName} ${nextStatus === 'ACTIVE' ? 'verified' : 'set to pending'}.`
      );
      fetchStudents();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleOpenDetails = async (student) => {
    setSelectedStudent(student);
    setLoadingHistory(true);
    try {
      const res = await studentService.getStudentHistory(student._id);
      setHistory(res.data.transactions || []);
    } catch (err) {
      toast.error(err.message);
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Student Records
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Verify student eligibility and inspect active borrowing records
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--color-text-secondary)' }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, ID, email, or department..."
            className="w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border px-3.5 py-2.5 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="ACTIVE">Verified / Active</option>
          <option value="PENDING">Pending Verification</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading student records..." />
      ) : error ? (
        <ErrorState title="Failed to load students" message={error} onRetry={fetchStudents} />
      ) : students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No students found"
          description="Try adjusting your search or verification filter."
        />
      ) : (
        <div className="theme-card overflow-hidden rounded-2xl shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead
                className="text-xs uppercase"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderBottom: '1px solid var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Student ID</th>
                  <th className="px-4 py-3">Department & Year</th>
                  <th className="px-4 py-3">Borrowed</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => {
                  const isVerified = student.accountStatus === 'ACTIVE';
                  return (
                    <tr
                      key={student._id}
                      style={{ borderBottom: '1px solid var(--color-border)' }}
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold">{student.fullName}</p>
                        <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                          {student.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold">
                        {student.studentId}
                      </td>
                      <td className="px-4 py-3.5" style={{ color: 'var(--color-text-secondary)' }}>
                        <p>{student.department}</p>
                        <p className="text-xs opacity-75">{student.academicYear}</p>
                      </td>
                      <td className="px-4 py-3.5 font-semibold">{student.activeLoans ?? 0} copies</td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={isVerified ? 'verified' : 'pending'}
                          label={isVerified ? 'Verified' : student.accountStatus}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenDetails(student)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                            style={{ border: '1px solid var(--color-border)' }}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(student)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                              isVerified ? '' : 'bg-theme-primary'
                            }`}
                            style={
                              isVerified
                                ? {
                                    border: '1px solid var(--color-border)',
                                    color: 'var(--color-text-secondary)',
                                  }
                                : undefined
                            }
                          >
                            {isVerified ? (
                              <>
                                <ShieldOff className="h-3.5 w-3.5" />
                                Revoke
                              </>
                            ) : (
                              <>
                                <CheckCircle className="h-3.5 w-3.5" />
                                Verify
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title="Student Borrowing Profile"
        maxWidth="max-w-xl"
      >
        {selectedStudent && (
          <div className="space-y-4">
            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: 'var(--color-surface-secondary)' }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold">{selectedStudent.fullName}</h3>
                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    {selectedStudent.studentId} • {selectedStudent.department} (
                    {selectedStudent.academicYear})
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    {selectedStudent.email}
                  </p>
                </div>
                <StatusBadge
                  status={selectedStudent.accountStatus === 'ACTIVE' ? 'verified' : 'pending'}
                  label={selectedStudent.accountStatus}
                />
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-sm font-semibold">
                Borrowing History ({history.length})
              </h4>
              {loadingHistory ? (
                <LoadingSpinner label="Loading history..." />
              ) : history.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  No borrowing records yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {history.map((tx) => (
                    <div
                      key={tx._id}
                      className="flex items-center justify-between rounded-xl p-3 text-xs"
                      style={{ border: '1px solid var(--color-border)' }}
                    >
                      <div>
                        <p className="font-semibold">{tx.bookId?.title}</p>
                        <p className="font-mono" style={{ color: 'var(--color-text-secondary)' }}>
                          {tx.copyId?.copyId} • Due {formatDate(tx.dueDate)}
                        </p>
                      </div>
                      <StatusBadge status={tx.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
