import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { IoTrendingUp, IoTrendingDown, IoWallet, IoCalendar } from 'react-icons/io5';
import api from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, getGreeting } from '../utils/formatters.js';
import PieChartWidget from '../components/PieChartWidget.jsx';
import BudgetGoalBar from '../components/BudgetGoalBar.jsx';
import ExpenseCard from '../components/ExpenseCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const statCardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, type: 'spring' },
  }),
};

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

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
          <div className="text-5xl">⚠️</div>
          <p className="text-lg font-semibold text-danger-600">{error}</p>
          <button onClick={fetchData} className="px-6 py-2.5 rounded-xl gradient-bg text-white font-semibold text-sm hover:shadow-lg transition-all">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Today's Spending",
      value: formatCurrency(summary?.todaySpent || 0),
      icon: IoCalendar,
      color: 'text-primary-500',
      bg: 'bg-primary-500/10',
      border: 'border-primary-500/30',
    },
    {
      label: 'Monthly Total',
      value: formatCurrency(summary?.monthTotal || 0),
      icon: IoTrendingUp,
      color: 'text-danger-500',
      bg: 'bg-danger-500/10',
      border: 'border-danger-500/30',
    },
    {
      label: 'Total Income',
      value: formatCurrency(summary?.totalIncome || 0),
      icon: IoWallet,
      color: 'text-accent-500',
      bg: 'bg-accent-500/10',
      border: 'border-accent-500/30',
    },
    {
      label: 'Balance',
      value: formatCurrency(summary?.balance || 0),
      icon: (summary?.balance || 0) >= 0 ? IoTrendingUp : IoTrendingDown,
      color: (summary?.balance || 0) >= 0 ? 'text-accent-500' : 'text-danger-500',
      bg: (summary?.balance || 0) >= 0 ? 'bg-accent-500/10' : 'bg-danger-500/10',
      border: (summary?.balance || 0) >= 0 ? 'border-accent-500/30' : 'border-danger-500/30',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Greeting Section */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4"
      >
        <h1 className="text-3xl sm:text-4xl font-bold text-dark-800 dark:text-dark-100">
          {getGreeting()}, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
        </h1>
        <p className="text-dark-500 dark:text-dark-400 text-base mt-2">
          Track your expenses and manage your finances
        </p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              className={`stat-card border ${stat.border} hover:border-primary-500/50`}
              custom={i}
              variants={statCardVariants}
              initial="hidden"
              animate="visible"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`w-11 h-11 rounded-xl ${stat.bg} border ${stat.border} flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
              <p className="text-xs font-medium text-dark-500 dark:text-dark-400 uppercase tracking-wide">{stat.label}</p>
              <p className="text-2xl font-bold text-dark-900 dark:text-white mt-2">{stat.value}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Budget Goal Bar */}
      <BudgetGoalBar dailyLimit={summary?.dailyLimit} todaySpent={summary?.todaySpent || 0} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie Chart - Spans 2 columns on large screens */}
        <div className="lg:col-span-2">
          <PieChartWidget data={summary?.categoryTotals || []} />
        </div>

        {/* Category List */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <h3 className="text-lg font-bold text-dark-800 dark:text-dark-100 mb-4">
            Category Expenses
          </h3>
          <div className="space-y-3">
            {(summary?.categoryTotals || []).map((cat, i) => {
              const total = summary?.monthTotal || 1;
              const pct = ((cat.total / total) * 100).toFixed(1);
              return (
                <motion.div
                  key={cat.category}
                  className="flex items-center gap-3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-dark-700 dark:text-dark-200 truncate">
                        {cat.category}
                      </span>
                      <span className="text-sm font-bold text-dark-800 dark:text-dark-100">
                        {formatCurrency(cat.total)}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-dark-100 dark:bg-dark-800 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-primary-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: 0.4 + i * 0.05 }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-dark-400 w-12 text-right">{pct}%</span>
                </motion.div>
              );
            })}
            {(summary?.categoryTotals || []).length === 0 && (
              <p className="text-sm text-dark-400 dark:text-dark-500 text-center py-8">
                No expenses this month yet.
              </p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Daily Spending Summary */}
      {(summary?.dailyTotals || []).length > 0 && (
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-lg font-bold text-dark-800 dark:text-dark-100 mb-4">
            Daily Spending (Last 30 Days)
          </h3>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
            {(summary?.dailyTotals || []).map((day, i) => {
              const isToday = day.date === new Date().toISOString().split('T')[0];
              return (
                <motion.div
                  key={day.date}
                  className={`shrink-0 w-28 p-3 rounded-xl border transition-all ${
                    isToday
                      ? 'border-primary-500/30 bg-primary-500/5'
                      : 'border-dark-200 dark:border-dark-700 bg-dark-50 dark:bg-dark-800/50'
                  }`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + i * 0.03 }}
                >
                  <p className="text-xs text-dark-500 dark:text-dark-400">
                    {isToday ? 'Today' : new Date(day.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </p>
                  <p className="text-sm font-bold text-dark-800 dark:text-dark-100 mt-1">
                    {formatCurrency(day.total)}
                  </p>
                  <p className="text-xs text-dark-400 mt-0.5">{day.count} txns</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Recent Expenses */}
      {recentExpenses.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-lg font-bold text-dark-800 dark:text-dark-100 mb-4">
            Recent Expenses
          </h3>
          <div className="space-y-3">
            {recentExpenses.map((expense, i) => (
              <ExpenseCard key={expense._id} expense={expense} index={i} />
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
