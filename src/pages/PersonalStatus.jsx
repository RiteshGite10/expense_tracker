import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { IoWallet, IoTrendingDown, IoTrendingUp, IoEye, IoEyeOff, IoSave, IoAdd } from 'react-icons/io5';
import api from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency } from '../utils/formatters.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';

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

  useEffect(() => { fetchData(); }, []);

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
      setSummary((prev) => ({ ...prev, totalIncome: res.data.user.totalIncome, balance: res.data.user.totalIncome - (prev?.monthTotal || 0) }));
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
        <div className="text-center space-y-3">
          <span className="text-4xl">⚠️</span>
          <p className="text-sm font-semibold text-danger-500">{error}</p>
          <button onClick={fetchData} className="biq-btn biq-btn-primary text-sm">Retry</button>
        </div>
      </div>
    );
  }

  const totalIncome = summary?.totalIncome || 0;
  const totalExpenses = summary?.monthTotal || 0;
  const balance = totalIncome - totalExpenses;

  const statusCards = [
    { label: 'Total Income', value: hidden ? '₹ ••••' : formatCurrency(totalIncome), icon: IoWallet, color: 'text-accent-500', bg: 'bg-accent-500/10' },
    { label: 'Total Expenses', value: hidden ? '₹ ••••' : formatCurrency(totalExpenses), icon: IoTrendingDown, color: 'text-danger-500', bg: 'bg-danger-500/10' },
    { label: 'Balance', value: hidden ? '₹ ••••' : formatCurrency(balance), icon: balance >= 0 ? IoTrendingUp : IoTrendingDown, color: balance >= 0 ? 'text-primary-500' : 'text-danger-500', bg: balance >= 0 ? 'bg-primary-500/10' : 'bg-danger-500/10' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <PageHeader
        title="Financial Status"
        subtitle="Your income, expenses, and balance this month"
        icon={IoWallet}
        action={
          <motion.button
            onClick={() => setHidden(!hidden)}
            whileTap={{ scale: 0.95 }}
            className="biq-btn biq-btn-secondary text-xs"
          >
            {hidden ? <IoEyeOff className="w-4 h-4" /> : <IoEye className="w-4 h-4" />}
            {hidden ? 'Show' : 'Hide'}
          </motion.button>
        }
      />

      {message && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="p-3 rounded-xl bg-accent-500/8 border border-accent-500/20 text-accent-600 dark:text-accent-400 text-sm font-medium">
          ✓ {message}
        </motion.div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        {statusCards.map((card, i) => (
          <StatCard key={card.label} {...card} index={i} />
        ))}
      </div>

      {/* Income Management */}
      <motion.div className="biq-card p-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-dark-800 dark:text-dark-100">Income Management</h3>
            <p className="text-[11px] text-dark-400 dark:text-dark-500 mt-0.5">Update your monthly income</p>
          </div>
          <motion.button
            onClick={() => setShowIncomeForm(!showIncomeForm)}
            whileTap={{ scale: 0.95 }}
            className="biq-btn biq-btn-secondary text-xs py-1.5"
          >
            <IoAdd className="w-4 h-4" />
            {showIncomeForm ? 'Cancel' : 'Update'}
          </motion.button>
        </div>

        {showIncomeForm ? (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3 border-t border-dark-100 dark:border-dark-700 pt-4">
            <div>
              <label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-1.5 block">
                Monthly Income <span className="text-danger-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400 font-semibold">₹</span>
                <input
                  id="income-input"
                  type="number"
                  min="0"
                  value={incomeInput}
                  onChange={(e) => setIncomeInput(e.target.value)}
                  placeholder="0.00"
                  className="biq-input pl-8 text-lg font-semibold"
                />
              </div>
            </div>
            <motion.button
              onClick={handleSaveIncome}
              disabled={saving}
              whileTap={{ scale: 0.98 }}
              className="w-full biq-btn biq-btn-primary py-3 text-sm disabled:opacity-60"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <motion.span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
                  Saving...
                </span>
              ) : (
                <span className="flex items-center gap-2"><IoSave className="w-4 h-4" /> Save Income</span>
              )}
            </motion.button>
          </motion.div>
        ) : (
          <div className="p-4 rounded-xl bg-dark-50 dark:bg-dark-800/50 border border-dark-100 dark:border-dark-700">
            <p className="text-[11px] font-medium text-dark-400 uppercase tracking-wider mb-1">Current Monthly Income</p>
            <p className="text-xl font-bold text-dark-900 dark:text-white">
              {hidden ? '₹ ••••' : formatCurrency(totalIncome)}
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
