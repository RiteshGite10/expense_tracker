import { motion } from 'framer-motion';

export default function StatCard({ label, value, icon: Icon, color = 'text-primary-500', bg = 'bg-primary-500/10', index = 0 }) {
  return (
    <motion.div
      className="biq-card p-5 sm:p-6 biq-card-hover"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.35, type: 'spring', stiffness: 300, damping: 25 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
      </div>
      <p className="text-[11px] font-semibold text-dark-500 dark:text-dark-400 uppercase tracking-wider">
        {label}
      </p>
      <p className="text-xl sm:text-2xl font-bold text-dark-900 dark:text-white mt-1.5 tracking-tight">
        {value}
      </p>
    </motion.div>
  );
}
