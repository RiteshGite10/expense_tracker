import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { IoTrendingUp, IoTrendingDown, IoWallet, IoCalendar } from 'react-icons/io5';
import api from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, getGreeting } from '../utils/formatters.js';
import PieChartWidget from '../components/PieChartWidget.jsx';
import BudgetGoalBar from '../components/BudgetGoalBar.jsx';
import ExpenseCard from '../components/ExpenseCard.jsx';
import StatCard from '../components/StatCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [summaryRes, expensesRes] = await Promise.all([
        api.get('/api/summary'),
        api.get('/api/expenses', { params: { limit: 5 } }),
      ]);
      setSummary(summaryRes.data);
      setRecentExpenses(expensesRes.data.expenses);
    } catch (err) {
      setError('Failed to load dashboard data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" text="Loading dashboard..." />;

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-4">
          <span className="text-4xl">⚠️</span>
          <p className="text-sm font-semibold text-danger-500">{error}</p>
          <button onClick={fetchData} className="biq-btn biq-btn-primary text-sm">Retry</button>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: "Today's Spending", value: formatCurrency(summary?.todaySpent || 0), icon: IoCalendar, color: 'text-primary-500', bg: 'bg-primary-500/10' },
    { label: 'Monthly Total', value: formatCurrency(summary?.monthTotal || 0), icon: IoTrendingUp, color: 'text-danger-500', bg: 'bg-danger-500/10' },
    { label: 'Total Income', value: formatCurrency(summary?.totalIncome || 0), icon: IoWallet, color: 'text-accent-500', bg: 'bg-accent-500/10' },
    {
      label: 'Balance',
      value: formatCurrency(summary?.balance || 0),
      icon: (summary?.balance || 0) >= 0 ? IoTrendingUp : IoTrendingDown,
      color: (summary?.balance || 0) >= 0 ? 'text-accent-500' : 'text-danger-500',
      bg: (summary?.balance || 0) >= 0 ? 'bg-accent-500/10' : 'bg-danger-500/10',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-bold text-dark-900 dark:text-dark-50 tracking-tight">
          {getGreeting()}, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
        </h1>
        <p className="text-dark-400 dark:text-dark-500 text-sm mt-1">
          Here's your financial overview
        </p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {statCards.map((stat, i) => (
          <StatCard key={stat.label} {...stat} index={i} />
        ))}
      </div>

      {/* Budget Goal Bar */}
      <BudgetGoalBar dailyLimit={summary?.dailyLimit} todaySpent={summary?.todaySpent || 0} />

      {/* Charts + Category Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3">
          <PieChartWidget data={summary?.categoryTotals || []} />
        </div>

        {/* Category breakdown */}
        <motion.div
          className="lg:col-span-2 biq-card p-6"
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
        >
          <h3 className="text-sm font-bold text-dark-800 dark:text-dark-100 mb-4">
            Category Expenses
          </h3>
          <div className="space-y-3">
            {(summary?.categoryTotals || []).map((cat, i) => {
              const total = summary?.monthTotal || 1;
              const pct = ((cat.total / total) * 100).toFixed(1);
              return (
                <motion.div
                  key={cat.category}
                  className="space-y-1.5"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.04 }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-dark-600 dark:text-dark-300 truncate">{cat.category}</span>
                    <span className="text-xs font-bold text-dark-800 dark:text-dark-100">{formatCurrency(cat.total)}</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-dark-100 dark:bg-dark-800 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-primary-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.7, delay: 0.3 + i * 0.04 }}
                    />
                  </div>
                </motion.div>
              );
            })}
            {(summary?.categoryTotals || []).length === 0 && (
              <p className="text-xs text-dark-400 text-center py-6">No expenses this month</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Daily Spending */}
      {(summary?.dailyTotals || []).length > 0 && (
        <motion.div className="biq-card p-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3 className="text-sm font-bold text-dark-800 dark:text-dark-100 mb-3">Daily Spending</h3>
          <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1">
            {(summary?.dailyTotals || []).map((day, i) => {
              const isToday = day.date === new Date().toISOString().split('T')[0];
              return (
                <motion.div
                  key={day.date}
                  className={`shrink-0 w-24 p-2.5 rounded-xl border text-center transition-all ${
                    isToday
                      ? 'border-primary-500/30 bg-primary-500/5'
                      : 'border-dark-200 dark:border-dark-700 bg-dark-50 dark:bg-dark-800/50'
                  }`}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.35 + i * 0.025 }}
                >
                  <p className="text-[10px] text-dark-400 dark:text-dark-500 font-medium">
                    {isToday ? 'Today' : new Date(day.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </p>
                  <p className="text-xs font-bold text-dark-800 dark:text-dark-100 mt-0.5">{formatCurrency(day.total)}</p>
                  <p className="text-[10px] text-dark-400 mt-0.5">{day.count} txn</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Recent Expenses */}
      {recentExpenses.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h3 className="text-sm font-bold text-dark-800 dark:text-dark-100 mb-3">Recent Expenses</h3>
          <div className="space-y-2">
            {recentExpenses.map((expense, i) => (
              <ExpenseCard key={expense._id} expense={expense} index={i} />
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
