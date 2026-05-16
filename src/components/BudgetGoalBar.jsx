import { motion } from 'framer-motion';
import { formatCurrency } from '../utils/formatters.js';
import { IoAlertCircle, IoCheckmarkCircle } from 'react-icons/io5';

export default function BudgetGoalBar({ dailyLimit, todaySpent }) {
  if (!dailyLimit || dailyLimit <= 0) return null;

  const percentage = Math.min((todaySpent / dailyLimit) * 100, 100);
  const isOver = todaySpent > dailyLimit;
  const remaining = dailyLimit - todaySpent;

  const getStatus = () => {
    if (percentage >= 100) return { color: '#ef4444', gradient: 'from-danger-500 to-danger-600', label: 'Over Budget', icon: IoAlertCircle };
    if (percentage >= 75) return { color: '#f59e0b', gradient: 'from-warning-400 to-warning-500', label: 'High Spending', icon: IoAlertCircle };
    return { color: '#10b981', gradient: 'from-accent-500 to-accent-600', label: 'On Track', icon: IoCheckmarkCircle };
  };

  const status = getStatus();
  const StatusIcon = status.icon;

  return (
    <motion.div
      className="biq-card p-5"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-dark-800 dark:text-dark-100">Daily Budget</h3>
          <p className="text-[11px] text-dark-400 dark:text-dark-500 mt-0.5">Today's spending limit</p>
        </div>
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-white text-[11px] font-semibold"
          style={{ background: status.color }}
        >
          <StatusIcon className="w-3 h-3" />
          {status.label}
        </div>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="w-full h-2.5 rounded-full bg-dark-100 dark:bg-dark-800 overflow-hidden">
          <motion.div
            className={`h-full bg-gradient-to-r ${status.gradient} rounded-full`}
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center justify-between text-xs">
        <div>
          <span className="text-dark-400 dark:text-dark-500">Spent </span>
          <span className="font-bold text-dark-800 dark:text-dark-100">{formatCurrency(todaySpent)}</span>
        </div>
        <div className="font-bold text-lg gradient-text">{Math.round(percentage)}%</div>
        <div className="text-right">
          <span className="text-dark-400 dark:text-dark-500">Left </span>
          <span className={`font-bold ${isOver ? 'text-danger-500' : 'text-accent-500'}`}>
            {formatCurrency(Math.max(0, remaining))}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
