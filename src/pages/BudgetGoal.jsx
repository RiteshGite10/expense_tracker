import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { IoFlag, IoSave, IoCheckmarkCircle } from 'react-icons/io5';
import api from '../utils/api.js';
import { formatCurrency } from '../utils/formatters.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import PageHeader from '../components/PageHeader.jsx';

export default function BudgetGoal() {
  const [dailyLimit, setDailyLimit] = useState('');
  const [currentLimit, setCurrentLimit] = useState(0);
  const [todaySpent, setTodaySpent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => { fetchData(); }, []);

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
      setError('Failed to update budget.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" text="Loading budget..." />;

  const percentage = currentLimit > 0 ? Math.min((todaySpent / currentLimit) * 100, 100) : 0;
  const isOver = todaySpent > currentLimit && currentLimit > 0;

  return (
    <div className="max-w-lg mx-auto space-y-8">
      <PageHeader title="Budget Goal" subtitle="Set a daily spending limit" icon={IoFlag} />

      {message && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="p-3 rounded-xl bg-accent-500/8 border border-accent-500/20 text-accent-600 dark:text-accent-400 text-sm font-medium flex items-center gap-2">
          <IoCheckmarkCircle className="w-4 h-4" /> {message}
        </motion.div>
      )}

      {/* Progress Ring */}
      {currentLimit > 0 && (
        <motion.div className="biq-card p-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4">Today's Progress</h3>

          <div className="relative w-36 h-36 mx-auto mb-5">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" strokeWidth="8" className="stroke-dark-100 dark:stroke-dark-800" />
              <motion.circle
                cx="60" cy="60" r="50" fill="none" strokeWidth="8" strokeLinecap="round"
                stroke={isOver ? '#ef4444' : percentage >= 75 ? '#f59e0b' : '#10b981'}
                strokeDasharray={`${2 * Math.PI * 50}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 50 * (1 - percentage / 100) }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-dark-800 dark:text-dark-100">{Math.round(percentage)}%</span>
              <span className="text-[10px] text-dark-400">used today</span>
            </div>
          </div>

          <div className="flex justify-between text-xs">
            <div>
              <p className="text-dark-400">Spent</p>
              <p className={`font-bold ${isOver ? 'text-danger-500' : 'text-dark-800 dark:text-dark-100'}`}>{formatCurrency(todaySpent)}</p>
            </div>
            <div className="text-center">
              <p className="text-dark-400">Limit</p>
              <p className="font-bold text-dark-800 dark:text-dark-100">{formatCurrency(currentLimit)}</p>
            </div>
            <div className="text-right">
              <p className="text-dark-400">Left</p>
              <p className={`font-bold ${isOver ? 'text-danger-500' : 'text-accent-500'}`}>{formatCurrency(Math.max(0, currentLimit - todaySpent))}</p>
            </div>
          </div>

          {isOver && (
            <motion.div className="mt-4 p-2.5 rounded-xl bg-danger-500/8 border border-danger-500/15 text-danger-500 text-xs text-center font-medium" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              ⚠️ Over budget by {formatCurrency(todaySpent - currentLimit)}
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Set Budget */}
      <motion.div className="biq-card p-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4">Set Daily Limit</h3>
        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-3 p-2.5 rounded-xl bg-danger-500/8 border border-danger-500/15 text-danger-500 text-xs font-medium">
            {error}
          </motion.div>
        )}
        <div className="space-y-3">
          <div>
            <label className="text-xs text-dark-400 mb-1 block">Amount (₹)</label>
            <input
              id="budget-limit-input"
              type="number"
              min="0"
              value={dailyLimit}
              onChange={(e) => setDailyLimit(e.target.value)}
              placeholder="Enter daily spending limit"
              className="biq-input"
            />
          </div>
          <motion.button
            onClick={handleSave}
            disabled={saving}
            className="w-full biq-btn biq-btn-primary py-3 text-sm disabled:opacity-60"
            whileTap={{ scale: 0.98 }}
          >
            <IoSave className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Budget Goal'}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
