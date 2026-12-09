import { BookMarked } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { transactionService } from '../../services/transactionService.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

export function MyBorrowingsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMyBorrowings = async () => {
      try {
        const res = await transactionService.getMyBorrowings();
        setTransactions(res.data.transactions || []);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadMyBorrowings();
  }, []);

  if (loading) return <LoadingSpinner label="Loading your borrowings..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Borrowings</h1>
        <p className="text-sm text-slate-500">
          View your currently borrowed books, due dates, and fine history
        </p>
      </div>

      {transactions.length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title="No borrowing records yet"
          description="Visit the library desk with your Student ID to borrow books."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Book</th>
                  <th className="px-4 py-3">Copy Code</th>
                  <th className="px-4 py-3">Issue Date</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Return Date</th>
                  <th className="px-4 py-3">Fine</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{tx.book?.title}</p>
                      <p className="text-xs text-slate-500">{tx.book?.author}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {tx.bookCopy?.copyCode}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(tx.issueDate)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(tx.dueDate)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(tx.returnDate)}</td>
                    <td className="px-4 py-3">
                      {tx.estimatedFine > 0 ? (
                        <span className="font-medium text-rose-600">
                          {formatCurrency(tx.estimatedFine)}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={tx.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
