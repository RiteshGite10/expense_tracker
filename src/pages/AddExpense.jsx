import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoCheckmarkCircle, IoAlertCircle } from 'react-icons/io5';
import api from '../utils/api.js';
import categories from '../utils/categories.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { formatDateInput } from '../utils/formatters.js';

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

    if (!form.amount || Number(form.amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    if (!form.category) {
      setError('Please select a category.');
      return;
    }

    try {
      setLoading(true);
      await api.post('/api/add-expense', {
        amount: Number(form.amount),
        category: form.category,
        date: form.date,
        notes: form.notes,
      });

      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add expense.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <motion.div
          className="card p-8 text-center"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          >
            <IoCheckmarkCircle className="w-20 h-20 text-accent-500 mx-auto mb-6" />
          </motion.div>
          <h2 className="text-2xl font-bold text-dark-800 dark:text-dark-100 mb-2">
            Expense Added Successfully!
          </h2>
          <p className="text-dark-500 dark:text-dark-400">
            Your expense has been recorded. Redirecting to dashboard...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">
            Add Expense
          </h1>
          <p className="text-dark-500 dark:text-dark-400">
            Record a new expense and categorize it
          </p>
        </div>

        <div className="card p-8 border border-primary-500/20">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-xl bg-danger-500/10 border border-danger-500/30 text-danger-600 dark:text-danger-400 text-sm flex items-center gap-3"
            >
              <IoAlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Amount */}
            <div>
              <label className="block text-sm font-semibold text-dark-700 dark:text-dark-200 mb-3">
                Amount <span className="text-danger-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-500 font-semibold text-lg">₹</span>
                <input
                  id="expense-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.amount}
                  onChange={handleChange('amount')}
                  placeholder="0.00"
                  required
                  className="w-full pl-8 pr-4 py-3 rounded-xl bg-dark-50 dark:bg-dark-800 border-2 border-dark-200 dark:border-dark-700 focus:border-primary-500 text-dark-800 dark:text-dark-100 placeholder-dark-400 text-lg font-semibold transition-all"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-dark-700 dark:text-dark-200 mb-3">
                Category <span className="text-danger-500">*</span>
              </label>
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = form.category === cat.name;
                  return (
                    <motion.button
                      key={cat.name}
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, category: cat.name }));
                        setError('');
                      }}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all text-xs font-medium ${
                        isSelected
                          ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:text-primary-400'
                          : 'border-dark-200 dark:border-dark-700 text-dark-500 dark:text-dark-400 hover:border-dark-300 dark:hover:border-dark-600'
                      }`}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Icon className="w-5 h-5" style={{ color: isSelected ? cat.color : undefined }} />
                      {cat.name}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-semibold text-dark-700 dark:text-dark-200 mb-3">
                Date <span className="text-danger-500">*</span>
              </label>
              <input
                id="expense-date"
                type="date"
                value={form.date}
                onChange={handleChange('date')}
                required
                className="w-full px-4 py-3 rounded-xl bg-dark-50 dark:bg-dark-800 border-2 border-dark-200 dark:border-dark-700 focus:border-primary-500 text-dark-800 dark:text-dark-100 text-sm transition-all font-medium"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-semibold text-dark-700 dark:text-dark-200 mb-3">
                Notes <span className="text-dark-400 font-normal text-xs">(optional)</span>
              </label>
              <textarea
                id="expense-notes"
                value={form.notes}
                onChange={handleChange('notes')}
                placeholder="What was this expense for?"
                rows={3}
                className="w-full px-4 py-3 rounded-xl bg-dark-50 dark:bg-dark-800 border-2 border-dark-200 dark:border-dark-700 focus:border-primary-500 text-dark-800 dark:text-dark-100 placeholder-dark-400 text-sm resize-none transition-all"
              />
            </div>

            {/* Submit */}
            <motion.button
              id="add-expense-submit"
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl gradient-bg text-white font-semibold text-sm shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 transition-all disabled:opacity-60"
              whileTap={{ scale: 0.98 }}
              whileHover={{ scale: 1.01 }}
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
      </motion.div>
    </div>
  );
}
