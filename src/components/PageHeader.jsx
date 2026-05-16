import { motion } from 'framer-motion';

export default function PageHeader({ title, subtitle, icon: Icon, action }) {
  return (
    <motion.div
      className="flex items-start justify-between gap-4 mb-6"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="min-w-0">
        <h1 className="text-2xl sm:text-3xl font-bold text-dark-900 dark:text-dark-50 flex items-center gap-2.5 tracking-tight">
          {Icon && (
            <div className="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-primary-500" />
            </div>
          )}
          {title}
        </h1>
        {subtitle && (
          <p className="text-dark-500 dark:text-dark-400 text-sm mt-1.5 ml-0.5">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </motion.div>
  );
}
