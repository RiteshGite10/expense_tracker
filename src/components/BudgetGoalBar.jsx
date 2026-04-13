import { motion } from 'framer-motion';
import { formatCurrency } from '../utils/formatters.js';
import { IoAlertCircle, IoCheckmarkCircle } from 'react-icons/io5';

export default function BudgetGoalBar({ dailyLimit, todaySpent }) {
  if (!dailyLimit || dailyLimit <= 0) return null;

  const percentage = Math.min((todaySpent / dailyLimit) * 100, 100);
  const isOver = todaySpent > dailyLimit;
  const remaining = dailyLimit - todaySpent;

  const getStatus = () => {
    if (percentage >= 100) return { color: 'from-danger-500 to-danger-600', bg: '#fef2f2', bgDark: '#450a0a', label: 'Over Budget', icon: IoAlertCircle };
    if (percentage >= 75) return { color: 'from-warning-500 to-warning-600', bg: '#fffbeb', bgDark: '#451a03', label: 'High Spending', icon: IoAlertCircle };
    return { color: 'from-accent-500 to-accent-600', bg: '#ecfdf5', bgDark: '#052e16', label: 'On Track', icon: IoCheckmarkCircle };
  };

  const status = getStatus();
  const StatusIcon = status.icon;

  return (
    <motion.div
      className="card p-6 border border-primary-500/20"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-dark-800 dark:text-dark-100">Daily Budget</h3>
          <p className="text-xs text-dark-500 dark:text-dark-400 mt-1">Spending limit for today</p>
        </div>
        <motion.div
          className={`px-4 py-2 rounded-lg bg-gradient-to-r ${status.color} text-white flex items-center gap-2`}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          <StatusIcon className="w-4 h-4" />
          <span className="text-sm font-semibold">{status.label}</span>
        </motion.div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="w-full h-4 rounded-full bg-dark-100 dark:bg-dark-800 overflow-hidden border border-dark-200 dark:border-dark-700">
          <motion.div
            className={`h-full bg-gradient-to-r ${status.color} rounded-full`}
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-3 rounded-lg bg-dark-50 dark:bg-dark-900 border border-dark-200 dark:border-dark-700">
          <p className="text-xs text-dark-500 dark:text-dark-400 font-medium">Spent</p>
          <p className="text-lg font-bold text-dark-900 dark:text-white mt-1">{formatCurrency(todaySpent)}</p>
        </div>
        <div className="p-3 rounded-lg bg-dark-50 dark:bg-dark-900 border border-dark-200 dark:border-dark-700">
          <p className="text-xs text-dark-500 dark:text-dark-400 font-medium">Limit</p>
          <p className="text-lg font-bold text-dark-900 dark:text-white mt-1">{formatCurrency(dailyLimit)}</p>
        </div>
        <div className="p-3 rounded-lg bg-accent-500/10 dark:bg-accent-500/20 border border-accent-500/30">
          <p className="text-xs text-accent-600 dark:text-accent-400 font-medium">Remaining</p>
          <p className={`text-lg font-bold mt-1 ${isOver ? 'text-danger-600 dark:text-danger-400' : 'text-accent-600 dark:text-accent-400'}`}>
            {formatCurrency(Math.max(0, remaining))}
          </p>
        </div>
      </div>

      {/* Percentage */}
      <div className="mt-4 text-center">
        <p className="text-3xl font-bold gradient-text">{Math.round(percentage)}%</p>
        <p className="text-xs text-dark-500 dark:text-dark-400 mt-1">of daily limit used</p>
      </div>
    </motion.div>
  );
}
