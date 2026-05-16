import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  IoHome, IoHomeOutline,
  IoAddCircle,
  IoCalendar, IoCalendarOutline,
  IoFlag, IoFlagOutline,
  IoPerson, IoPersonOutline,
} from 'react-icons/io5';

const tabs = [
  { to: '/', label: 'Home', icon: IoHomeOutline, activeIcon: IoHome },
  { to: '/transactions', label: 'History', icon: IoCalendarOutline, activeIcon: IoCalendar },
  { to: '/add-expense', label: 'Add', fab: true, icon: IoAddCircle, activeIcon: IoAddCircle },
  { to: '/budget', label: 'Budget', icon: IoFlagOutline, activeIcon: IoFlag },
  { to: '/status', label: 'Profile', icon: IoPersonOutline, activeIcon: IoPerson },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav className="biq-bottom-nav" id="bottom-navigation">
      <div className="flex items-end justify-around px-2 pt-1.5 pb-1.5">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.to;
          const IconComponent = isActive ? tab.activeIcon : tab.icon;

          if (tab.fab) {
            return (
              <Link key={tab.to} to={tab.to} className="biq-bottom-nav-item" aria-label={tab.label}>
                <motion.div
                  className="biq-fab-nav"
                  whileTap={{ scale: 0.9 }}
                >
                  <IconComponent className="w-6 h-6" />
                </motion.div>
              </Link>
            );
          }

          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`biq-bottom-nav-item ${isActive ? 'active' : ''}`}
            >
              <IconComponent className="w-5 h-5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
