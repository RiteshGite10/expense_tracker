import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoHome,
  IoAddCircle,
  IoCalendar,
  IoWallet,
  IoChevronDown,
  IoSparkles,
  IoLogOut,
  IoMenu,
  IoClose,
  IoFlag,
} from 'react-icons/io5';
import ThemeToggle from './ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const mainLinks = [
  { to: '/', icon: IoHome, label: 'Home' },
  { to: '/add-expense', icon: IoAddCircle, label: 'Add Expense' },
  { to: '/transactions', icon: IoCalendar, label: 'Transactions' },
  { to: '/status', icon: IoWallet, label: 'Status' },
];

const otherLinks = [
  { to: '/insights', icon: IoSparkles, label: 'AI Insights' },
  { to: '/budget', icon: IoFlag, label: 'Budget Goal' },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [othersOpen, setOthersOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOthersOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOthersOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-dark-200/40 dark:border-dark-700/40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <motion.div 
              className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-primary-500/30"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="text-white text-lg font-black">B</span>
            </motion.div>
            <motion.span 
              className="text-xl font-bold gradient-text hidden sm:block"
              whileHover={{ scale: 1.02 }}
            >
              BUDGET IQ
            </motion.span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {mainLinks.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <motion.div key={link.to} whileHover={{ scale: 1.02 }}>
                  <Link
                    to={link.to}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-primary-500/15 text-primary-600 dark:text-primary-400 border border-primary-500/30'
                        : 'text-dark-600 dark:text-dark-300 hover:bg-dark-100/50 dark:hover:bg-dark-800/50'
                    }`}
                  >
                    <link.icon className="w-4 h-4" />
                    {link.label}
                  </Link>
                </motion.div>
              );
            })}

            {/* Others Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <motion.button
                onClick={() => setOthersOpen(!othersOpen)}
                whileHover={{ scale: 1.02 }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  otherLinks.some((l) => location.pathname === l.to)
                    ? 'bg-primary-500/15 text-primary-600 dark:text-primary-400 border border-primary-500/30'
                    : 'text-dark-600 dark:text-dark-300 hover:bg-dark-100/50 dark:hover:bg-dark-800/50'
                }`}
              >
                More
                <motion.div animate={{ rotate: othersOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <IoChevronDown className="w-4 h-4" />
                </motion.div>
              </motion.button>

              <AnimatePresence>
                {othersOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -12, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.92 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-full mt-3 w-52 card p-2 shadow-xl"
                  >
                    {otherLinks.map((link) => {
                      const isActive = location.pathname === link.to;
                      return (
                        <Link
                          key={link.to}
                          to={link.to}
                          className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                            isActive
                              ? 'bg-primary-500/15 text-primary-600 dark:text-primary-400'
                              : 'text-dark-600 dark:text-dark-300 hover:bg-dark-100/50 dark:hover:bg-dark-800/50'
                          }`}
                        >
                          <link.icon className="w-5 h-5" />
                          {link.label}
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <ThemeToggle />

            {/* User Avatar */}
            <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full gradient-bg flex items-center justify-center text-white text-xs font-bold shadow-md">
                {getInitials(user?.name)}
              </div>
              <span className="hidden sm:block text-sm font-semibold text-dark-700 dark:text-dark-200 max-w-[100px] truncate">
                {user?.name}
              </span>
            </motion.div>

            <motion.button
              onClick={handleLogout}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="hidden md:flex p-2 rounded-xl text-dark-500 hover:text-danger-500 hover:bg-danger-500/10 transition-all"
              title="Logout"
            >
              <IoLogOut className="w-5 h-5" />
            </motion.button>

            {/* Mobile Menu Button */}
            <motion.button
              onClick={() => setMobileOpen(!mobileOpen)}
              whileTap={{ scale: 0.95 }}
              className="md:hidden p-2 rounded-xl text-dark-600 dark:text-dark-300 hover:bg-dark-100 dark:hover:bg-dark-800"
            >
              {mobileOpen ? <IoClose className="w-6 h-6" /> : <IoMenu className="w-6 h-6" />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-t border-dark-200/50 dark:border-dark-700/50"
          >
            <div className="p-4 space-y-1">
              {[...mainLinks, ...otherLinks].map((link) => {
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                      ${isActive
                        ? 'bg-primary-500/10 text-primary-600 dark:text-primary-400'
                        : 'text-dark-600 dark:text-dark-300 hover:bg-dark-100 dark:hover:bg-dark-800'
                      }
                    `}
                  >
                    <link.icon className="w-5 h-5" />
                    {link.label}
                  </Link>
                );
              })}
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-danger-500 hover:bg-danger-500/10 transition-all w-full"
              >
                <IoLogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
