import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { IoSearch, IoCalendar, IoChevronBack, IoChevronForward } from 'react-icons/io5';
import api from '../utils/api.js';
import { formatDateInput, formatCurrency } from '../utils/formatters.js';
import ExpenseCard from '../components/ExpenseCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import PageHeader from '../components/PageHeader.jsx';
import FilterChip from '../components/FilterChip.jsx';
import EmptyState from '../components/EmptyState.jsx';
import categories from '../utils/categories.js';

const LIMIT = 20;

export default function DailyTransactions() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('single');
  const [date, setDate] = useState(formatDateInput(new Date()));
  const [startDate, setStartDate] = useState(formatDateInput(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)));
  const [endDate, setEndDate] = useState(formatDateInput(new Date()));
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => { setPage(1); }, [date, startDate, endDate, categoryFilter, mode]);
  useEffect(() => { fetchExpenses(); }, [date, startDate, endDate, categoryFilter, mode, page]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      setError('');
      const params = { page, limit: LIMIT };
      if (mode === 'single') { params.date = date; } else { params.startDate = startDate; params.endDate = endDate; }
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
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Transactions"
        subtitle="View and manage your expenses"
        icon={IoCalendar}
      />

      {/* Filters Card */}
      <motion.div className="biq-card p-4" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        {/* Date mode chips */}
        <div className="flex gap-2 mb-3">
          <FilterChip label="Single Day" active={mode === 'single'} onClick={() => setMode('single')} />
          <FilterChip label="Date Range" active={mode === 'range'} onClick={() => setMode('range')} />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {mode === 'single' ? (
            <div className="flex-1">
              <label className="text-[11px] font-semibold text-dark-400 uppercase tracking-wider mb-1 block">Date</label>
              <input id="filter-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="biq-input text-sm" />
            </div>
          ) : (
            <>
              <div className="flex-1">
                <label className="text-[11px] font-semibold text-dark-400 uppercase tracking-wider mb-1 block">From</label>
                <input id="filter-start-date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="biq-input text-sm" />
              </div>
              <div className="flex-1">
                <label className="text-[11px] font-semibold text-dark-400 uppercase tracking-wider mb-1 block">To</label>
                <input id="filter-end-date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="biq-input text-sm" />
              </div>
            </>
          )}
          <div className="flex-1">
            <label className="text-[11px] font-semibold text-dark-400 uppercase tracking-wider mb-1 block">Category</label>
            <select id="filter-category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="biq-input text-sm">
              <option value="">All Categories</option>
              {categories.map((cat) => (<option key={cat.name} value={cat.name}>{cat.name}</option>))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* Summary bar */}
      <motion.div
        className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-primary-50 dark:bg-primary-500/5 border border-primary-500/15"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
      >
        <span className="text-xs font-medium text-primary-700 dark:text-primary-300">
          {totalCount} transaction{totalCount !== 1 ? 's' : ''}
        </span>
        <span className="text-xs font-bold text-primary-600 dark:text-primary-400">
          Total: {formatCurrency(dayTotal)}
        </span>
      </motion.div>

      {/* List */}
      {loading ? (
        <LoadingSpinner text="Loading transactions..." />
      ) : error ? (
        <div className="biq-card p-8 text-center">
          <p className="text-danger-500 text-sm mb-3">{error}</p>
          <button onClick={fetchExpenses} className="biq-btn biq-btn-primary text-sm">Retry</button>
        </div>
      ) : expenses.length === 0 ? (
        <EmptyState
          icon={IoSearch}
          title="No transactions found"
          description="Try changing the date or category filter"
        />
      ) : (
        <div className="space-y-2">
          {expenses.map((expense, i) => (
            <ExpenseCard key={expense._id} expense={expense} index={i} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div className="flex items-center justify-center gap-3 pt-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="biq-btn biq-btn-secondary text-xs py-2 px-3 disabled:opacity-40"
          >
            <IoChevronBack className="w-3.5 h-3.5" /> Prev
          </button>
          <span className="text-xs text-dark-400 font-medium">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="biq-btn biq-btn-secondary text-xs py-2 px-3 disabled:opacity-40"
          >
            Next <IoChevronForward className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
    </div>
  );
}
