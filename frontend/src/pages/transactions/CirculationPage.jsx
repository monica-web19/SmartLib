import { CheckCircle2, ShieldAlert, UserCheck } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { QrScanner } from '../../components/qr/QrScanner.jsx';
import { bookService } from '../../services/bookService.js';
import { studentService } from '../../services/studentService.js';
import { transactionService } from '../../services/transactionService.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

export function CirculationPage() {
  const [scannedCopy, setScannedCopy] = useState(null);
  const [studentQuery, setStudentQuery] = useState('');
  const [verifiedStudent, setVerifiedStudent] = useState(null);
  const [notes, setNotes] = useState('');
  const [finePaid, setFinePaid] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleQrScan = async (rawQr) => {
    try {
      const res = await bookService.lookupByQr(rawQr);
      setScannedCopy(res.data.copy);
      setVerifiedStudent(null);
      setStudentQuery('');
      setNotes('');
      setFinePaid(false);
      toast.success(`Copy ${res.data.copy.copyCode} loaded.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleLookupStudent = async (e) => {
    e.preventDefault();
    if (!studentQuery.trim()) return;
    try {
      const res = await studentService.getStudentDetails(studentQuery.trim());
      setVerifiedStudent(res.data.student);
      if (!res.data.student.isVerified) {
        toast.error('Student found, but not yet verified. Verify in Students page first.');
      } else {
        toast.success(`Verified student: ${res.data.student.name}`);
      }
    } catch (err) {
      setVerifiedStudent(null);
      toast.error(err.message);
    }
  };

  const handleIssue = async () => {
    if (!scannedCopy || !verifiedStudent) return;
    setProcessing(true);
    try {
      const res = await transactionService.issueBook({
        qrCode: scannedCopy.copyCode,
        studentId: verifiedStudent.studentId,
        notes,
      });
      toast.success(`Issued ${scannedCopy.copyCode} to ${verifiedStudent.name}`);
      setScannedCopy(null);
      setVerifiedStudent(null);
      setStudentQuery('');
      setNotes('');
      return res;
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleReturn = async () => {
    if (!scannedCopy) return;
    setProcessing(true);
    try {
      const res = await transactionService.returnBook({
        qrCode: scannedCopy.copyCode,
        finePaid,
        notes,
      });
      const { fineAmount } = res.data;
      toast.success(
        fineAmount > 0
          ? `Book returned. Overdue fine: ${formatCurrency(fineAmount)}`
          : `Book ${scannedCopy.copyCode} returned successfully.`
      );
      setScannedCopy(null);
      setNotes('');
      setFinePaid(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          QR Book Issue & Return
        </h1>
        <p className="text-sm text-slate-500">
          Scan a physical copy QR code to issue to a verified student or process a return
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <QrScanner onScan={handleQrScan} label="1. Scan Physical Book Copy QR" />

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-base font-semibold text-slate-900">2. Copy Details & Action</h3>

          {!scannedCopy ? (
            <p className="mt-6 text-sm text-slate-500">
              Scan a QR code or enter a copy code to inspect availability or active loan details.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{scannedCopy.book?.title}</p>
                    <p className="text-xs text-slate-500">{scannedCopy.book?.author}</p>
                  </div>
                  <StatusBadge status={scannedCopy.status} />
                </div>
                <p className="mt-2 font-mono text-xs text-slate-600">
                  Copy Code: {scannedCopy.copyCode} • Condition: {scannedCopy.condition}
                </p>
              </div>

              {scannedCopy.status === 'available' && (
                <div className="space-y-4">
                  <form onSubmit={handleLookupStudent} className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Verify Student ID before issuing *
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={studentQuery}
                        onChange={(e) => setStudentQuery(e.target.value)}
                        placeholder="Enter Student ID (e.g. STU2026001)"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-indigo-500 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                      >
                        Verify
                      </button>
                    </div>
                  </form>

                  {verifiedStudent && (
                    <div
                      className={`rounded-lg border p-3.5 text-sm ${
                        verifiedStudent.isVerified
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-amber-200 bg-amber-50 text-amber-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        {verifiedStudent.isVerified ? (
                          <UserCheck className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <ShieldAlert className="h-4 w-4 text-amber-600" />
                        )}
                        {verifiedStudent.name} ({verifiedStudent.studentId})
                      </div>
                      <p className="mt-1 text-xs">
                        {verifiedStudent.department} • {verifiedStudent.email}
                      </p>
                    </div>
                  )}

                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional issue notes..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />

                  <button
                    type="button"
                    disabled={!verifiedStudent?.isVerified || processing}
                    onClick={handleIssue}
                    className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {processing ? 'Issuing Book...' : 'Confirm & Issue Book'}
                  </button>
                </div>
              )}

              {scannedCopy.status === 'issued' && (
                <div className="space-y-4">
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm">
                    <p className="font-semibold text-amber-900">Currently Issued To:</p>
                    <p className="mt-1 text-amber-800">
                      {scannedCopy.currentTransaction?.student?.name} (
                      {scannedCopy.currentTransaction?.student?.studentId})
                    </p>
                    <p className="mt-1 text-xs text-amber-700">
                      Due Date: {formatDate(scannedCopy.currentTransaction?.dueDate)}
                    </p>
                  </div>

                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={finePaid}
                      onChange={(e) => setFinePaid(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    Mark any applicable overdue fine as paid at return
                  </label>

                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional return notes..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />

                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleReturn}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {processing ? 'Processing Return...' : 'Complete Return'}
                  </button>
                </div>
              )}

              {(scannedCopy.status === 'maintenance' || scannedCopy.status === 'lost') && (
                <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                  This copy is marked as <strong>{scannedCopy.status}</strong> and cannot be issued.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
