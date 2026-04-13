import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { IoFlag, IoSave, IoCheckmarkCircle } from 'react-icons/io5';
import api from '../utils/api.js';
import { formatCurrency } from '../utils/formatters.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function BudgetGoal() {
  const [dailyLimit, setDailyLimit] = useState('');
  const [currentLimit, setCurrentLimit] = useState(0);
  const [todaySpent, setTodaySpent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setError('');
      const res = await api.get('/api/summary');
      setCurrentLimit(res.data.dailyLimit || 0);
      setDailyLimit((res.data.dailyLimit || '').toString());
      setTodaySpent(res.data.todaySpent || 0);
    } catch (err) {
      console.error(err);
      setError('Failed to load budget data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!dailyLimit || Number(dailyLimit) < 0) return;
    try {
      setSaving(true);
      setError('');
      await api.post('/api/set-budget', { dailyLimit: Number(dailyLimit) });
      setCurrentLimit(Number(dailyLimit));
      setMessage('Budget goal updated!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to update budget. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" text="Loading budget..." />;

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <p className="text-danger-500 mb-4">{error}</p>
          <button onClick={fetchData} className="px-4 py-2 rounded-xl gradient-bg text-white text-sm font-medium">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const percentage = currentLimit > 0 ? Math.min((todaySpent / currentLimit) * 100, 100) : 0;
  const isOver = todaySpent > currentLimit && currentLimit > 0;

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-dark-800 dark:text-dark-100 flex items-center gap-2">
          <IoFlag className="w-6 h-6 text-primary-500" /> Daily Budget Goal
        </h1>
        <p className="text-dark-500 dark:text-dark-400 text-sm mt-1">Set a daily spending limit</p>
      </motion.div>

      {message && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-3 rounded-xl bg-accent-500/10 border border-accent-500/20 text-accent-600 dark:text-accent-400 text-sm text-center font-medium flex items-center justify-center gap-2">
          <IoCheckmarkCircle className="w-4 h-4" /> {message}
        </motion.div>
      )}

      {/* Current Status */}
      {currentLimit > 0 && (
        <motion.div className="card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h3 className="text-sm font-semibold text-dark-600 dark:text-dark-300 mb-4">Today's Progress</h3>
          <div className="relative w-40 h-40 mx-auto mb-4">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" strokeWidth="10" className="stroke-dark-100 dark:stroke-dark-800" />
              <motion.circle
                cx="60" cy="60" r="50" fill="none" strokeWidth="10" strokeLinecap="round"
                stroke={isOver ? '#ef4444' : percentage >= 75 ? '#f59e0b' : '#10b981'}
                strokeDasharray={`${2 * Math.PI * 50}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 50 * (1 - percentage / 100) }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-dark-800 dark:text-dark-100">{Math.round(percentage)}%</span>
              <span className="text-xs text-dark-500 dark:text-dark-400">used</span>
            </div>
          </div>
          <div className="flex justify-between text-sm">
            <div className="text-center">
              <p className="text-dark-500 dark:text-dark-400 text-xs">Spent</p>
              <p className={`font-bold ${isOver ? 'text-danger-500' : 'text-dark-800 dark:text-dark-100'}`}>{formatCurrency(todaySpent)}</p>
            </div>
            <div className="text-center">
              <p className="text-dark-500 dark:text-dark-400 text-xs">Limit</p>
              <p className="font-bold text-dark-800 dark:text-dark-100">{formatCurrency(currentLimit)}</p>
            </div>
            <div className="text-center">
              <p className="text-dark-500 dark:text-dark-400 text-xs">Remaining</p>
              <p className={`font-bold ${isOver ? 'text-danger-500' : 'text-accent-500'}`}>{formatCurrency(Math.max(0, currentLimit - todaySpent))}</p>
            </div>
          </div>
          {isOver && (
            <motion.div className="mt-4 p-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-danger-500 text-sm text-center font-medium" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              ⚠️ You've exceeded your daily budget by {formatCurrency(todaySpent - currentLimit)}
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Set Budget Form */}
      <motion.div className="card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4">Set Daily Limit</h3>
        {error && (
          <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="mb-4 p-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-danger-600 dark:text-danger-400 text-xs font-medium">
            {error}
          </motion.div>
        )}
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-dark-500 dark:text-dark-400 mb-1.5">Amount (₹)</label>
            <input
              id="budget-limit-input"
              type="number"
              min="0"
              value={dailyLimit}
              onChange={(e) => setDailyLimit(e.target.value)}
              placeholder="Enter daily spending limit"
              className="w-full px-4 py-3 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 placeholder-dark-400 text-sm"
            />
          </div>
          <motion.button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-3 rounded-xl gradient-bg text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
            whileTap={{ scale: 0.98 }}
          >
            <IoSave className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Budget Goal'}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
