import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { IoHome } from 'react-icons/io5';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-dark-50 dark:bg-dark-950">
      <motion.div
        className="biq-card p-10 max-w-sm w-full text-center"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        <motion.div
          className="text-7xl font-black gradient-text mb-2"
          initial={{ y: -10 }}
          animate={{ y: 0 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          404
        </motion.div>
        <h2 className="text-lg font-bold text-dark-800 dark:text-dark-100 mb-1.5">Page Not Found</h2>
        <p className="text-dark-400 dark:text-dark-500 text-sm mb-6">
          The page you're looking for doesn't exist.
        </p>
        <Link
          to="/"
          className="biq-btn biq-btn-primary"
        >
          <IoHome className="w-4 h-4" />
          Back to Home
        </Link>
      </motion.div>
    </div>
  );
}
