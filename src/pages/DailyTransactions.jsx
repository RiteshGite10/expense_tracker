import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { IoSearch, IoCalendar, IoFilter, IoChevronBack, IoChevronForward } from 'react-icons/io5';
import api from '../utils/api.js';
import { formatDateInput, formatCurrency } from '../utils/formatters.js';
import ExpenseCard from '../components/ExpenseCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import categories from '../utils/categories.js';

const LIMIT = 20;

export default function DailyTransactions() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('single'); // 'single' or 'range'
  const [date, setDate] = useState(formatDateInput(new Date()));
  const [startDate, setStartDate] = useState(formatDateInput(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)));
  const [endDate, setEndDate] = useState(formatDateInput(new Date()));
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [date, startDate, endDate, categoryFilter, mode]);

  useEffect(() => {
    fetchExpenses();
  }, [date, startDate, endDate, categoryFilter, mode, page]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      setError('');
      const params = { page, limit: LIMIT };
      if (mode === 'single') {
        params.date = date;
      } else {
        params.startDate = startDate;
        params.endDate = endDate;
      }
      if (categoryFilter) params.category = categoryFilter;

      const res = await api.get('/api/expenses', { params });
      setExpenses(res.data.expenses);
      setTotalCount(res.data.total);
    } catch (err) {
      setError('Failed to load transactions.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const dayTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalPages = Math.ceil(totalCount / LIMIT);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/expense/${id}`);
      setExpenses((prev) => prev.filter((e) => e._id !== id));
      setTotalCount((prev) => prev - 1);
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-dark-800 dark:text-dark-100">
          Daily Transactions
        </h1>
        <p className="text-dark-500 dark:text-dark-400 text-sm mt-1">
          View and filter your expenses by date
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div
        className="card p-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {/* Date mode toggle */}
        <div className="flex bg-dark-100 dark:bg-dark-800 rounded-xl p-1 mb-3">
          <button
            onClick={() => setMode('single')}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${mode === 'single' ? 'bg-white dark:bg-dark-700 shadow-sm text-primary-600 dark:text-primary-400' : 'text-dark-500 dark:text-dark-400'}`}
          >
            Single Day
          </button>
          <button
            onClick={() => setMode('range')}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${mode === 'range' ? 'bg-white dark:bg-dark-700 shadow-sm text-primary-600 dark:text-primary-400' : 'text-dark-500 dark:text-dark-400'}`}
          >
            Date Range
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {mode === 'single' ? (
            <div className="flex-1">
              <label className="block text-xs font-semibold text-dark-500 dark:text-dark-400 mb-1.5">
                <IoCalendar className="inline w-3.5 h-3.5 mr-1" />
                Date
              </label>
              <input
                id="filter-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 text-sm"
              />
            </div>
          ) : (
            <>
              <div className="flex-1">
                <label className="block text-xs font-semibold text-dark-500 dark:text-dark-400 mb-1.5">
                  <IoCalendar className="inline w-3.5 h-3.5 mr-1" />
                  From
                </label>
                <input
                  id="filter-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 text-sm"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-semibold text-dark-500 dark:text-dark-400 mb-1.5">
                  <IoCalendar className="inline w-3.5 h-3.5 mr-1" />
                  To
                </label>
                <input
                  id="filter-end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 text-sm"
                />
              </div>
            </>
          )}
          <div className="flex-1">
            <label className="block text-xs font-semibold text-dark-500 dark:text-dark-400 mb-1.5">
              <IoFilter className="inline w-3.5 h-3.5 mr-1" />
              Category
            </label>
            <select
              id="filter-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 text-sm"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* Summary bar */}
      <motion.div
        className="flex items-center justify-between px-4 py-3 rounded-xl bg-primary-500/10 dark:bg-primary-500/5 border border-primary-500/20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
          {totalCount} transaction{totalCount !== 1 ? 's' : ''} found
        </span>
        <span className="text-sm font-bold text-primary-600 dark:text-primary-400">
          Page total: {formatCurrency(dayTotal)}
        </span>
      </motion.div>

      {/* Expense List */}
      {loading ? (
        <LoadingSpinner text="Loading transactions..." />
      ) : error ? (
        <motion.div
          className="card p-8 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p className="text-danger-500 mb-4">{error}</p>
          <button onClick={fetchExpenses} className="px-4 py-2 rounded-xl gradient-bg text-white text-sm font-medium">
            Retry
          </button>
        </motion.div>
      ) : expenses.length === 0 ? (
        <motion.div
          className="card p-8 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <IoSearch className="w-12 h-12 text-dark-300 dark:text-dark-600 mx-auto mb-3" />
          <p className="text-dark-500 dark:text-dark-400 font-medium">
            No transactions found
          </p>
          <p className="text-dark-400 dark:text-dark-500 text-sm mt-1">
            Try changing the date or category filter
          </p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {expenses.map((expense, i) => (
            <ExpenseCard key={expense._id} expense={expense} index={i} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          className="flex items-center justify-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center gap-1 px-4 py-2 rounded-xl bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300 text-sm font-medium disabled:opacity-40 hover:bg-dark-200 dark:hover:bg-dark-700 transition-all"
          >
            <IoChevronBack className="w-4 h-4" /> Prev
          </button>
          <span className="text-sm text-dark-500 dark:text-dark-400">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex items-center gap-1 px-4 py-2 rounded-xl bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300 text-sm font-medium disabled:opacity-40 hover:bg-dark-200 dark:hover:bg-dark-700 transition-all"
          >
            Next <IoChevronForward className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </div>
  );
}
