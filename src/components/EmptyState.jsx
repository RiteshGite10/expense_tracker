import { motion } from 'framer-motion';

export default function EmptyState({ icon: Icon, emoji, title, description, action }) {
  return (
    <motion.div
      className="biq-card p-10 text-center"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
    >
      <div className="flex justify-center mb-4">
        {Icon ? (
          <div className="w-16 h-16 rounded-2xl bg-dark-100 dark:bg-dark-800 flex items-center justify-center">
            <Icon className="w-8 h-8 text-dark-400 dark:text-dark-500" />
          </div>
        ) : (
          <span className="text-5xl">{emoji || '📭'}</span>
        )}
      </div>
      <h3 className="text-lg font-semibold text-dark-800 dark:text-dark-100 mb-1.5">
        {title}
      </h3>
      <p className="text-sm text-dark-500 dark:text-dark-400 max-w-xs mx-auto leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}
