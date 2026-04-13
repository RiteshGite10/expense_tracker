import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IoWallet,
  IoTrendingDown,
  IoTrendingUp,
  IoEye,
  IoEyeOff,
  IoSave,
  IoAdd,
} from 'react-icons/io5';
import api from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, maskAmount } from '../utils/formatters.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function PersonalStatus() {
  const { user, updateUser } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hidden, setHidden] = useState(true);
  const [incomeInput, setIncomeInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [showIncomeForm, setShowIncomeForm] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/api/summary');
      setSummary(res.data);
      setIncomeInput(res.data.totalIncome?.toString() || '');
    } catch (err) {
      console.error(err);
      setError('Failed to load financial data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveIncome = async () => {
    if (!incomeInput || Number(incomeInput) < 0) return;

    try {
      setSaving(true);
      const res = await api.post('/api/set-income', { totalIncome: Number(incomeInput) });
      updateUser({ totalIncome: res.data.user.totalIncome });
      setSummary((prev) => ({
        ...prev,
        totalIncome: res.data.user.totalIncome,
        balance: res.data.user.totalIncome - (prev?.monthTotal || 0),
      }));
      setMessage('Income updated successfully!');
      setShowIncomeForm(false);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Failed to update income.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" text="Loading status..." />;

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-4">
          <div className="text-5xl">⚠️</div>
          <p className="text-lg font-semibold text-danger-600">{error}</p>
          <button onClick={fetchData} className="px-6 py-2.5 rounded-xl gradient-bg text-white font-semibold text-sm hover:shadow-lg transition-all">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const totalIncome = summary?.totalIncome || 0;
  const totalExpenses = summary?.monthTotal || 0;
  const balance = totalIncome - totalExpenses;

  const statusCards = [
    {
      label: 'Total Income',
      value: totalIncome,
      icon: IoWallet,
      color: 'text-accent-500',
      bg: 'from-accent-500/15 to-accent-500/5',
      borderColor: 'border-accent-500/30',
    },
    {
      label: 'Total Expenses',
      value: totalExpenses,
      icon: IoTrendingDown,
      color: 'text-danger-500',
      bg: 'from-danger-500/15 to-danger-500/5',
      borderColor: 'border-danger-500/30',
    },
    {
      label: 'Remaining Balance',
      value: balance,
      icon: balance >= 0 ? IoTrendingUp : IoTrendingDown,
      color: balance >= 0 ? 'text-primary-500' : 'text-danger-500',
      bg: balance >= 0 ? 'from-primary-500/15 to-primary-500/5' : 'from-danger-500/15 to-danger-500/5',
      borderColor: balance >= 0 ? 'border-primary-500/30' : 'border-danger-500/30',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-dark-800 dark:text-dark-100">
            Financial Status
          </h1>
          <p className="text-dark-500 dark:text-dark-400 text-base mt-2">
            Track your income, expenses, and balance for this month
          </p>
        </div>

        {/* Privacy Toggle */}
        <motion.button
          onClick={() => setHidden(!hidden)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-4 py-3 rounded-xl bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300 font-semibold text-sm hover:bg-dark-200 dark:hover:bg-dark-700 transition-all border border-dark-200 dark:border-dark-700"
        >
          {hidden ? <IoEyeOff className="w-5 h-5" /> : <IoEye className="w-5 h-5" />}
          <span>{hidden ? 'Show' : 'Hide'}</span>
        </motion.button>
      </motion.div>

      {/* Success message */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10, x: -20 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={{ opacity: 0 }}
          className="p-4 rounded-xl bg-accent-500/10 border border-accent-500/30 text-accent-600 dark:text-accent-400 text-sm font-semibold flex items-center gap-3"
        >
          ✓ {message}
        </motion.div>
      )}

      {/* Status Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {statusCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              className={`stat-card bg-gradient-to-br ${card.bg} border border-l-4 ${card.borderColor.split(' ').join('-l-4 ')} rounded-xl p-6`}
              style={{ borderLeftColor: card.color.replace('text-', '') }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.3 }}
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-xs font-semibold text-dark-500 dark:text-dark-400 uppercase tracking-wider">
                    {card.label}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-white/10 dark:bg-dark-800/30 flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
              <motion.p
                className="text-3xl font-bold text-dark-900 dark:text-white"
                key={`${card.label}-${hidden}`}
                initial={{ opacity: 0, filter: 'blur(8px)' }}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.3 }}
              >
                {hidden ? '₹ ••••' : formatCurrency(card.value)}
              </motion.p>
            </motion.div>
          );
        })}
      </div>

      {/* Add Income Section */}
      <motion.div
        className="card p-7 border border-primary-500/20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-bold text-dark-800 dark:text-dark-100">
              Income Management
            </h3>
            <p className="text-xs text-dark-500 dark:text-dark-400 mt-1">
              Update your total monthly income
            </p>
          </div>
          <motion.button
            onClick={() => setShowIncomeForm(!showIncomeForm)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-primary-600 dark:text-primary-400 bg-primary-500/10 hover:bg-primary-500/20 transition-all border border-primary-500/30"
          >
            <IoAdd className="w-5 h-5" />
            {showIncomeForm ? 'Cancel' : 'Update'}
          </motion.button>
        </div>

        {showIncomeForm && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
            className="space-y-4 border-t border-dark-200 dark:border-dark-700 pt-4"
          >
            <div>
              <label className="block text-sm font-semibold text-dark-700 dark:text-dark-200 mb-3">
                Total Monthly Income <span className="text-danger-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-500 font-semibold text-lg">₹</span>
                <input
                  id="income-input"
                  type="number"
                  min="0"
                  value={incomeInput}
                  onChange={(e) => setIncomeInput(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-3 rounded-xl bg-dark-50 dark:bg-dark-800 border-2 border-dark-200 dark:border-dark-700 focus:border-primary-500 text-dark-800 dark:text-dark-100 placeholder-dark-400 text-lg font-semibold transition-all"
                />
              </div>
            </div>
            <motion.button
              onClick={handleSaveIncome}
              disabled={saving}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 rounded-xl gradient-bg text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 transition-all disabled:opacity-60"
            >
              {saving ? (
                <>
                  <motion.span
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                  />
                  Saving...
                </>
              ) : (
                <>
                  <IoSave className="w-4 h-4" />
                  Save Income
                </>
              )}
            </motion.button>
          </motion.div>
        )}

        {!showIncomeForm && (
          <div className="p-4 rounded-lg bg-primary-500/5 border border-primary-500/20">
            <p className="text-xs font-medium text-dark-500 dark:text-dark-400 uppercase tracking-wide mb-2">
              Current Monthly Income
            </p>
            <p className="text-2xl font-bold text-dark-900 dark:text-white">
              {hidden ? '₹ ••••' : formatCurrency(totalIncome)}
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
