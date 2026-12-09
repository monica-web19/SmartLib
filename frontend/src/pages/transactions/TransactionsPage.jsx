import { ArrowLeftRight, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { transactionService } from '../../services/transactionService.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

export function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(search, 300);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await transactionService.getTransactions({
        status,
        search: debouncedSearch,
      });
      setTransactions(res.data.transactions || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, debouncedSearch]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handlePayFine = async (id) => {
    try {
      await transactionService.settleFine(id);
      toast.success('Fine marked as paid.');
      fetchTransactions();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Transaction History</h1>
        <p className="text-sm text-slate-500">
          Audit log of all issued, returned, and overdue book copies
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by book title, copy code, or student..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="issued">Issued</option>
          <option value="overdue">Overdue</option>
          <option value="returned">Returned</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading transactions..." />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="No transactions found"
          description="Transactions appear here once books are issued or returned."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Book & Copy</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Issued</th>
                  <th className="px-4 py-3">Due</th>
                  <th className="px-4 py-3">Returned</th>
                  <th className="px-4 py-3">Fine</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{tx.book?.title}</p>
                      <p className="font-mono text-xs text-slate-500">{tx.bookCopy?.copyCode}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-900">{tx.student?.name}</p>
                      <p className="text-xs text-slate-500">{tx.student?.studentId}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(tx.issueDate)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(tx.dueDate)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(tx.returnDate)}</td>
                    <td className="px-4 py-3">
                      {tx.fineAmount > 0 ? (
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-rose-600">
                            {formatCurrency(tx.fineAmount)}
                          </span>
                          {!tx.finePaid ? (
                            <button
                              type="button"
                              onClick={() => handlePayFine(tx._id)}
                              className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                            >
                              Mark Paid
                            </button>
                          ) : (
                            <span className="text-xs text-emerald-600">Paid</span>
                          )}
                        </div>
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
