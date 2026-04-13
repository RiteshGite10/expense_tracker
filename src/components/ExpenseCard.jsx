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
      className="card p-5 flex items-center gap-4 border-l-4 group"
      style={{ borderLeftColor: category.color }}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      whileHover={{ scale: 1.01, boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
      layout
    >
      <motion.div
        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
        style={{
          backgroundColor: isDark ? category.bgDark : category.bgLight,
          color: category.color,
        }}
        whileHover={{ scale: 1.1, rotate: 5 }}
      >
        <Icon className="w-6 h-6" />
      </motion.div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-semibold text-dark-800 dark:text-dark-100 truncate text-base">
            {expense.category}
          </h4>
          <span className="font-bold text-lg text-dark-900 dark:text-white whitespace-nowrap bg-gradient-to-r from-primary-500/20 to-primary-600/20 px-3 py-1 rounded-lg">
            {formatCurrency(expense.amount)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 mt-2">
          <p className="text-sm text-dark-500 dark:text-dark-400 truncate">
            {expense.notes ? expense.notes : <span className="italic">No notes</span>}
          </p>
          <span className="text-xs text-dark-400 dark:text-dark-500 whitespace-nowrap font-medium">
            {formatDate(expense.date)}
          </span>
        </div>
      </div>

      {onDelete && (
        <motion.button
          onClick={handleDelete}
          disabled={deleting}
          className={`shrink-0 p-2.5 rounded-lg transition-all font-semibold ${
            confirming
              ? 'bg-danger-500/20 text-danger-600 dark:text-danger-400 hover:bg-danger-500/30'
              : 'text-dark-400 hover:text-danger-500 hover:bg-danger-500/10'
          } disabled:opacity-40`}
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.1 }}
          title={confirming ? 'Click again to confirm delete' : 'Delete expense'}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={confirming ? 'confirm' : 'delete'}
              initial={{ opacity: 0, rotate: -180 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 180 }}
            >
              <IoTrash className="w-5 h-5" />
            </motion.div>
          </AnimatePresence>
        </motion.button>
      )}
    </motion.div>
  );
}
