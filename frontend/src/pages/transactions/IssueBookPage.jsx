import { CheckCircle2, ShieldAlert, UserCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { QrScanner } from '../../components/qr/QrScanner.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { copyService } from '../../services/copyService.js';
import { settingsService } from '../../services/settingsService.js';
import { studentService } from '../../services/studentService.js';
import { transactionService } from '../../services/transactionService.js';
import { formatDate } from '../../utils/formatters.js';

export function IssueBookPage() {
  const [searchParams] = useSearchParams();
  const { isLibrarian } = useAuth();

  const [copyInfo, setCopyInfo] = useState(null);
  const [loadingCopy, setLoadingCopy] = useState(false);
  const [studentIdInput, setStudentIdInput] = useState('');
  const [verifiedStudent, setVerifiedStudent] = useState(null);
  const [verifyingStudent, setVerifyingStudent] = useState(false);
  const [notes, setNotes] = useState('');
  const [loanDays, setLoanDays] = useState(14);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    settingsService
      .getSettings()
      .then((res) => {
        if (res.data?.settings?.borrowingPeriodDays) {
          setLoanDays(res.data.settings.borrowingPeriodDays);
        }
      })
      .catch(() => {});
  }, []);

  const handleScanCopy = async (rawCode) => {
    setLoadingCopy(true);
    try {
      const res = await copyService.scanByQr(rawCode);
      const copy = res.data.copy;
      setCopyInfo(copy);
      setVerifiedStudent(null);
      if (copy.status !== 'AVAILABLE') {
        toast.error(`Copy ${copy.copyId} is ${copy.status} and cannot be issued.`);
      } else {
        toast.success(`Copy ${copy.copyId} ready for issue.`);
      }
    } catch (err) {
      toast.error(err.message);
      setCopyInfo(null);
    } finally {
      setLoadingCopy(false);
    }
  };

  useEffect(() => {
    const prefilled = searchParams.get('copy');
    if (prefilled) handleScanCopy(prefilled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleVerifyStudent = async (e) => {
    e.preventDefault();
    if (!studentIdInput.trim()) return;
    setVerifyingStudent(true);
    try {
      const res = await studentService.getStudentDetails(studentIdInput.trim());
      const student = res.data.student;
      setVerifiedStudent(student);
      if (student.accountStatus !== 'ACTIVE') {
        toast.error('Student account is pending verification or suspended.');
      } else {
        toast.success(`Verified ${student.fullName}`);
      }
    } catch (err) {
      setVerifiedStudent(null);
      toast.error(err.message);
    } finally {
      setVerifyingStudent(false);
    }
  };

  const issueDate = new Date();
  const dueDate = new Date(issueDate.getTime() + loanDays * 24 * 60 * 60 * 1000);

  const handleConfirmIssue = async () => {
    if (!isLibrarian || submitting || !copyInfo || !verifiedStudent) return;
    setSubmitting(true);
    try {
      await transactionService.issueBook({
        qrCode: copyInfo.copyId,
        studentId: verifiedStudent.studentId,
        notes,
      });
      toast.success(`Issued ${copyInfo.copyId} to ${verifiedStudent.fullName}`);
      await handleScanCopy(copyInfo.copyId);
      setVerifiedStudent(null);
      setStudentIdInput('');
      setNotes('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Issue Books
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Scan an available physical copy, verify student eligibility, and confirm checkout
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <QrScanner
          onScan={handleScanCopy}
          label="Step 1: Scan Available Book Copy"
          sampleCodes={[
            { code: 'BK001-C02', tag: 'Available' },
            { code: 'BK003-C01', tag: 'Available' },
            { code: 'BK004-C01', tag: 'Available' },
          ]}
        />

        <div className="theme-card rounded-2xl p-6 shadow-xs">
          <h3 className="text-base font-semibold">Step 2: Verify Student & Confirm Issue</h3>

          {loadingCopy ? (
            <LoadingSpinner label="Checking copy availability..." />
          ) : !copyInfo ? (
            <p className="mt-6 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              Scan an available copy QR code on the left to begin checkout.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              <div
                className="rounded-xl p-4"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold">{copyInfo.bookId?.title}</p>
                    <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                      {copyInfo.bookId?.author}
                    </p>
                  </div>
                  <StatusBadge status={copyInfo.status} />
                </div>
                <p
                  className="mt-2 font-mono text-xs"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  Copy: {copyInfo.copyId} • {copyInfo.shelfLocation}
                </p>
              </div>

              {copyInfo.status !== 'AVAILABLE' ? (
                <div
                  className="rounded-xl p-3.5 text-sm"
                  style={{
                    backgroundColor: 'var(--color-danger-bg)',
                    color: 'var(--color-danger-text)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  This copy is currently <strong>{copyInfo.status}</strong> and cannot be issued.
                </div>
              ) : (
                <>
                  <form onSubmit={handleVerifyStudent} className="space-y-2">
                    <label className="block text-sm font-medium">
                      Student ID (e.g. STU-DEMO-001) *
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={studentIdInput}
                        onChange={(e) => setStudentIdInput(e.target.value)}
                        placeholder="e.g. STU-DEMO-001"
                        className="flex-1 rounded-xl border px-3 py-2 text-sm uppercase focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={verifyingStudent}
                        className="bg-theme-sidebar rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60"
                      >
                        {verifyingStudent ? '...' : 'Verify'}
                      </button>
                    </div>
                  </form>

                  {verifiedStudent && (
                    <div
                      className="rounded-xl p-4 text-sm"
                      style={{
                        backgroundColor:
                          verifiedStudent.accountStatus === 'ACTIVE'
                            ? 'var(--color-success-bg)'
                            : 'var(--color-warning-bg)',
                        color:
                          verifiedStudent.accountStatus === 'ACTIVE'
                            ? 'var(--color-success-text)'
                            : 'var(--color-warning-text)',
                        border: '1px solid var(--color-border)',
                      }}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        {verifiedStudent.accountStatus === 'ACTIVE' ? (
                          <UserCheck className="h-4 w-4" />
                        ) : (
                          <ShieldAlert className="h-4 w-4" />
                        )}
                        {verifiedStudent.fullName} ({verifiedStudent.studentId})
                      </div>
                      <p className="mt-1 text-xs">
                        {verifiedStudent.department} • {verifiedStudent.academicYear}
                      </p>

                      {verifiedStudent.accountStatus === 'ACTIVE' && (
                        <div
                          className="mt-3 grid grid-cols-2 gap-2 pt-2.5 text-xs"
                          style={{ borderTop: '1px solid var(--color-border)' }}
                        >
                          <div>
                            Issue Date: <strong>{formatDate(issueDate)}</strong>
                          </div>
                          <div>
                            Due Date: <strong>{formatDate(dueDate)}</strong>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional issue notes..."
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                  />

                  <button
                    type="button"
                    disabled={verifiedStudent?.accountStatus !== 'ACTIVE' || submitting}
                    onClick={() => setConfirmOpen(true)}
                    className="bg-theme-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {submitting ? 'Issuing...' : 'Issue Book to Student'}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmIssue}
        title="Confirm Book Issue"
        message={`Issue copy ${copyInfo?.copyId} ("${copyInfo?.bookId?.title}") to ${verifiedStudent?.fullName} (${verifiedStudent?.studentId}) due on ${formatDate(dueDate)}?`}
        confirmLabel="Confirm Issue"
        danger={false}
      />
    </div>
  );
}
