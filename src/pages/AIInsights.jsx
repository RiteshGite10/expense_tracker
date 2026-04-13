import { useState } from 'react';
import { motion } from 'framer-motion';
import { IoSparkles, IoRefresh } from 'react-icons/io5';
import DOMPurify from 'dompurify';
import api from '../utils/api.js';
import { formatCurrency } from '../utils/formatters.js';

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
        return <h2 key={idx} className="text-lg font-bold text-dark-800 dark:text-dark-100 mt-6 mb-2">{trimmed.replace(/^##\s*/, '').replace(/\*\*/g, '')}</h2>;
      }
      if (trimmed.startsWith('# ')) {
        return <h1 key={idx} className="text-xl font-bold gradient-text mt-4 mb-3">{trimmed.replace(/^#\s*/, '').replace(/\*\*/g, '')}</h1>;
      }
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const content = DOMPurify.sanitize(trimmed.replace(/^[-*]\s*/, '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'));
        return <li key={idx} className="flex items-start gap-2 text-sm text-dark-600 dark:text-dark-300 mb-1"><span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-2 shrink-0" /><span dangerouslySetInnerHTML={{ __html: content }} /></li>;
      }
      if (trimmed === '') return <div key={idx} className="h-2" />;
      const content = DOMPurify.sanitize(trimmed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'));
      return <p key={idx} className="text-sm text-dark-600 dark:text-dark-300 mb-2 leading-relaxed" dangerouslySetInnerHTML={{ __html: content }} />;
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-dark-800 dark:text-dark-100 flex items-center gap-2">
          <IoSparkles className="w-6 h-6 text-primary-500" /> AI Insights
        </h1>
        <p className="text-dark-500 dark:text-dark-400 text-sm mt-1">Powered by Gemini AI</p>
      </motion.div>

      {!insights && !loading && (
        <motion.div className="card p-8 text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="w-20 h-20 rounded-2xl gradient-bg flex items-center justify-center mx-auto mb-4 shadow-lg">
            <IoSparkles className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-lg font-bold text-dark-800 dark:text-dark-100 mb-2">Get Smart Insights</h2>
          <p className="text-dark-500 dark:text-dark-400 text-sm mb-6 max-w-sm mx-auto">Our AI will analyze your last 30 days of spending.</p>
          <motion.button onClick={fetchInsights} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-bg text-white font-semibold text-sm shadow-lg" whileTap={{ scale: 0.98 }}>
            <IoSparkles className="w-4 h-4" /> Generate Insights
          </motion.button>
          {error && <p className="text-danger-500 text-sm mt-4">{error}</p>}
        </motion.div>
      )}

      {loading && (
        <motion.div className="card p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex flex-col items-center gap-4">
            <motion.div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center" animate={{ rotate: [0, 5, -5, 0] }} transition={{ duration: 2, repeat: Infinity }}>
              <IoSparkles className="w-8 h-8 text-white" />
            </motion.div>
            <p className="text-sm font-medium text-dark-600 dark:text-dark-300">Analyzing your spending patterns...</p>
            <div className="space-y-2 w-full max-w-md">
              {[1, 2, 3].map((i) => (
                <motion.div key={i} className="h-3 rounded-full bg-dark-100 dark:bg-dark-800" animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }} style={{ width: `${100 - i * 20}%` }} />
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {insights && !loading && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="card p-3 text-center"><p className="text-xs text-dark-500 dark:text-dark-400">Total Spent</p><p className="text-sm font-bold text-dark-800 dark:text-dark-100 mt-0.5">{formatCurrency(meta.totalSpent || 0)}</p></div>
            <div className="card p-3 text-center"><p className="text-xs text-dark-500 dark:text-dark-400">Avg Daily</p><p className="text-sm font-bold text-dark-800 dark:text-dark-100 mt-0.5">{formatCurrency(meta.avgDaily || 0)}</p></div>
            <div className="card p-3 text-center"><p className="text-xs text-dark-500 dark:text-dark-400">Categories</p><p className="text-sm font-bold text-dark-800 dark:text-dark-100 mt-0.5">{meta.categories || 0}</p></div>
          </div>
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2"><IoSparkles className="w-4 h-4 text-primary-500" /><span className="text-sm font-bold text-dark-700 dark:text-dark-200">AI Analysis</span></div>
              <motion.button onClick={fetchInsights} className="flex items-center gap-1 text-xs font-semibold text-primary-500" whileTap={{ scale: 0.95 }}><IoRefresh className="w-3.5 h-3.5" /> Regenerate</motion.button>
            </div>
            <div>{renderMarkdown(insights)}</div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
