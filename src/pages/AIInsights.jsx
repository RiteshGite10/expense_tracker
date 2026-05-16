import { useState } from 'react';
import { motion } from 'framer-motion';
import { IoSparkles, IoRefresh } from 'react-icons/io5';
import DOMPurify from 'dompurify';
import api from '../utils/api.js';
import { formatCurrency } from '../utils/formatters.js';
import PageHeader from '../components/PageHeader.jsx';

export default function AIInsights() {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [meta, setMeta] = useState({});

  const fetchInsights = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/api/insights');
      setInsights(res.data.insights);
      setMeta({ totalSpent: res.data.totalSpent, avgDaily: res.data.avgDaily, categories: res.data.categories });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate insights.');
    } finally {
      setLoading(false);
    }
  };

  const renderMarkdown = (text) => {
    if (!text) return null;
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('## ')) {
        return <h2 key={idx} className="text-base font-bold text-dark-800 dark:text-dark-100 mt-5 mb-2">{trimmed.replace(/^##\s*/, '').replace(/\*\*/g, '')}</h2>;
      }
      if (trimmed.startsWith('# ')) {
        return <h1 key={idx} className="text-lg font-bold gradient-text mt-3 mb-2">{trimmed.replace(/^#\s*/, '').replace(/\*\*/g, '')}</h1>;
      }
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const content = DOMPurify.sanitize(trimmed.replace(/^[-*]\s*/, '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'));
        return <li key={idx} className="flex items-start gap-2 text-sm text-dark-600 dark:text-dark-300 mb-1"><span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 shrink-0" /><span dangerouslySetInnerHTML={{ __html: content }} /></li>;
      }
      if (trimmed === '') return <div key={idx} className="h-2" />;
      const content = DOMPurify.sanitize(trimmed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'));
      return <p key={idx} className="text-sm text-dark-600 dark:text-dark-300 mb-1.5 leading-relaxed" dangerouslySetInnerHTML={{ __html: content }} />;
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader title="AI Insights" subtitle="Powered by Gemini AI" icon={IoSparkles} />

      {!insights && !loading && (
        <motion.div className="biq-card p-10 text-center" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-500/20">
            <IoSparkles className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-lg font-bold text-dark-800 dark:text-dark-100 mb-1.5">Get Smart Insights</h2>
          <p className="text-dark-400 dark:text-dark-500 text-sm mb-6 max-w-xs mx-auto">
            AI will analyze your last 30 days of spending patterns.
          </p>
          <motion.button onClick={fetchInsights} className="biq-btn biq-btn-primary" whileTap={{ scale: 0.98 }}>
            <IoSparkles className="w-4 h-4" /> Generate Insights
          </motion.button>
          {error && <p className="text-danger-500 text-sm mt-4">{error}</p>}
        </motion.div>
      )}

      {loading && (
        <motion.div className="biq-card p-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex flex-col items-center gap-4">
            <motion.div
              className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <IoSparkles className="w-7 h-7 text-white" />
            </motion.div>
            <p className="text-sm font-medium text-dark-500 dark:text-dark-400">Analyzing your spending...</p>
            <div className="space-y-2 w-full max-w-xs">
              {[1, 2, 3].map((i) => (
                <motion.div key={i} className="skeleton h-2.5 rounded-full" animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }} style={{ width: `${100 - i * 20}%` }} />
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {insights && !loading && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {/* Meta stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="biq-card p-3 text-center">
              <p className="text-[11px] text-dark-400 font-medium uppercase tracking-wider">Total Spent</p>
              <p className="text-sm font-bold text-dark-800 dark:text-dark-100 mt-0.5">{formatCurrency(meta.totalSpent || 0)}</p>
            </div>
            <div className="biq-card p-3 text-center">
              <p className="text-[11px] text-dark-400 font-medium uppercase tracking-wider">Avg Daily</p>
              <p className="text-sm font-bold text-dark-800 dark:text-dark-100 mt-0.5">{formatCurrency(meta.avgDaily || 0)}</p>
            </div>
            <div className="biq-card p-3 text-center">
              <p className="text-[11px] text-dark-400 font-medium uppercase tracking-wider">Categories</p>
              <p className="text-sm font-bold text-dark-800 dark:text-dark-100 mt-0.5">{meta.categories || 0}</p>
            </div>
          </div>

          {/* AI content */}
          <div className="biq-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <IoSparkles className="w-4 h-4 text-primary-500" />
                <span className="text-sm font-bold text-dark-700 dark:text-dark-200">AI Analysis</span>
              </div>
              <motion.button onClick={fetchInsights} className="biq-btn biq-btn-ghost text-xs py-1 px-2" whileTap={{ scale: 0.95 }}>
                <IoRefresh className="w-3.5 h-3.5" /> Regenerate
              </motion.button>
            </div>
            <div>{renderMarkdown(insights)}</div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
