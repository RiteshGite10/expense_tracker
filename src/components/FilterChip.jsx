import { motion } from 'framer-motion';

export default function FilterChip({ label, icon: Icon, active, onClick }) {
  return (
    <motion.button
      onClick={onClick}
      className={`biq-chip ${active ? 'active' : ''}`}
      whileTap={{ scale: 0.95 }}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {label}
    </motion.button>
  );
}
