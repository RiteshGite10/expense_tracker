import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoCheckmarkCircle, IoAlertCircle } from 'react-icons/io5';
import api from '../utils/api.js';
import categories from '../utils/categories.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { formatDateInput } from '../utils/formatters.js';
import PageHeader from '../components/PageHeader.jsx';

export default function AddExpense() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    amount: '',
    category: '',
    date: formatDateInput(new Date()),
    notes: '',
  });

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.amount || Number(form.amount) <= 0) { setError('Please enter a valid amount.'); return; }
    if (!form.category) { setError('Please select a category.'); return; }

    try {
      setLoading(true);
      await api.post('/api/add-expense', {
        amount: Number(form.amount),
        category: form.category,
        date: form.date,
        notes: form.notes,
      });
      setSuccess(true);
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add expense.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-lg mx-auto py-16">
        <motion.div
          className="biq-card p-10 text-center"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 200 }}
          >
            <IoCheckmarkCircle className="w-16 h-16 text-accent-500 mx-auto mb-4" />
          </motion.div>
          <h2 className="text-xl font-bold text-dark-800 dark:text-dark-100 mb-1.5">Expense Added!</h2>
          <p className="text-dark-400 dark:text-dark-500 text-sm">Redirecting to dashboard...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader title="Add Expense" subtitle="Record a new expense and categorize it" />

      <div className="biq-card p-6 sm:p-8">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 p-3 rounded-xl bg-danger-500/8 border border-danger-500/20 text-danger-500 text-sm flex items-center gap-2"
          >
            <IoAlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Amount */}
          <div>
            <label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-2 block">
              Amount <span className="text-danger-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400 font-semibold text-lg">₹</span>
              <input
                id="expense-amount"
                type="number"
                step="0.01"
                min="0"
                value={form.amount}
                onChange={handleChange('amount')}
                placeholder="0.00"
                required
                className="biq-input pl-9 text-xl font-bold h-14"
              />
            </div>
          </div>

          {/* Category - Horizontal scrollable chips */}
          <div>
            <label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-2.5 block">
              Category <span className="text-danger-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const CatIcon = cat.icon;
                const isSelected = form.category === cat.name;
                return (
                  <motion.button
                    key={cat.name}
                    type="button"
                    onClick={() => { setForm((prev) => ({ ...prev, category: cat.name })); setError(''); }}
                    className={`biq-chip ${isSelected ? 'active' : ''}`}
                    whileTap={{ scale: 0.95 }}
                  >
                    <CatIcon className="w-4 h-4" style={{ color: isSelected ? cat.color : undefined }} />
                    {cat.name}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-2 block">
              Date <span className="text-danger-500">*</span>
            </label>
            <input
              id="expense-date"
              type="date"
              value={form.date}
              onChange={handleChange('date')}
              required
              className="biq-input"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-2 block">
              Notes <span className="text-dark-400 font-normal text-xs">(optional)</span>
            </label>
            <textarea
              id="expense-notes"
              value={form.notes}
              onChange={handleChange('notes')}
              placeholder="What was this expense for?"
              rows={3}
              className="biq-input resize-none"
            />
          </div>

          {/* Submit */}
          <motion.button
            id="add-expense-submit"
            type="submit"
            disabled={loading}
            className="w-full biq-btn biq-btn-primary py-3.5 text-sm disabled:opacity-60"
            whileTap={{ scale: 0.98 }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <motion.span
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full inline-block"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                />
                Adding...
              </span>
            ) : (
              'Add Expense'
            )}
          </motion.button>
        </form>
      </div>
    </div>
  );
}
