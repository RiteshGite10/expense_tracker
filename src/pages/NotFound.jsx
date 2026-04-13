import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { IoHome, IoWarning } from 'react-icons/io5';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-dark-50 dark:bg-dark-950">
      <motion.div
        className="card p-8 max-w-md w-full text-center"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring' }}
      >
        <motion.div
          className="w-20 h-20 rounded-2xl bg-warning-500/10 flex items-center justify-center mx-auto mb-6"
          initial={{ rotate: -10 }}
          animate={{ rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          <IoWarning className="w-10 h-10 text-warning-500" />
        </motion.div>

        <h1 className="text-6xl font-black gradient-text mb-2">404</h1>
        <h2 className="text-lg font-bold text-dark-800 dark:text-dark-100 mb-2">Page Not Found</h2>
        <p className="text-dark-500 dark:text-dark-400 text-sm mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-bg text-white font-semibold text-sm shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 transition-all"
        >
          <IoHome className="w-4 h-4" />
          Back to Home
        </Link>
      </motion.div>
    </div>
  );
}
