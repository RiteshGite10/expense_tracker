import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoTrash } from 'react-icons/io5';
import { getCategoryByName } from '../utils/categories.js';
import { formatCurrency, formatDate } from '../utils/formatters.js';
import { useTheme } from '../context/ThemeContext.jsx';

export default function ExpenseCard({ expense, index = 0, onDelete }) {
  const { isDark } = useTheme();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const category = getCategoryByName(expense.category);
  const Icon = category.icon;

  const handleDelete = async () => {
    if (!confirming) {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 3000);
      return;
    }
    setDeleting(true);
    if (onDelete) await onDelete(expense._id);
  };

  return (
    <motion.div
      className="biq-card px-4 py-3.5 flex items-center gap-3.5 group"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.25 }}
      layout
    >
      {/* Category Icon */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{
          backgroundColor: isDark ? category.bgDark : category.bgLight,
          color: category.color,
        }}
      >
        <Icon className="w-5 h-5" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-semibold text-dark-800 dark:text-dark-100 text-sm truncate">
            {expense.category}
          </h4>
          <span className="font-bold text-sm text-dark-900 dark:text-white whitespace-nowrap">
            {formatCurrency(expense.amount)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <p className="text-xs text-dark-400 dark:text-dark-500 truncate">
            {expense.notes || <span className="italic">No notes</span>}
          </p>
          <span className="text-[11px] text-dark-400 dark:text-dark-500 whitespace-nowrap">
            {formatDate(expense.date)}
          </span>
        </div>
      </div>

      {/* Delete */}
      {onDelete && (
        <motion.button
          onClick={handleDelete}
          disabled={deleting}
          className={`shrink-0 p-2 rounded-lg transition-all ${
            confirming
              ? 'bg-danger-500/10 text-danger-500'
              : 'text-dark-300 dark:text-dark-600 opacity-0 group-hover:opacity-100 hover:text-danger-500 hover:bg-danger-500/8'
          } disabled:opacity-40`}
          whileTap={{ scale: 0.9 }}
          title={confirming ? 'Click again to confirm' : 'Delete'}
        >
          <IoTrash className="w-4 h-4" />
        </motion.button>
      )}
    </motion.div>
  );
}
