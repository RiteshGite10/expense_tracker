import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoHome,
  IoAddCircle,
  IoCalendar,
  IoWallet,
  IoSparkles,
  IoLogOut,
  IoMenu,
  IoClose,
  IoFlag,
  IoChevronDown,
} from 'react-icons/io5';
import ThemeToggle from './ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const navLinks = [
  { to: '/', icon: IoHome, label: 'Home' },
  { to: '/add-expense', icon: IoAddCircle, label: 'Add Expense' },
  { to: '/transactions', icon: IoCalendar, label: 'Transactions' },
  { to: '/status', icon: IoWallet, label: 'Status' },
  { to: '/insights', icon: IoSparkles, label: 'AI Insights' },
  { to: '/budget', icon: IoFlag, label: 'Budget' },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-dark-200/60 dark:border-dark-800/60">
      <div className="biq-container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center shadow-md shadow-primary-500/20">
              <span className="text-white text-base font-black tracking-tight">B</span>
            </div>
            <span className="text-lg font-bold text-dark-900 dark:text-white hidden sm:block tracking-tight">
              Budget<span className="text-primary-500">IQ</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-dark-500 dark:text-dark-400 hover:text-dark-800 dark:hover:text-dark-200 hover:bg-dark-100/60 dark:hover:bg-dark-800/60'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.div
                      className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary-500 rounded-full"
                      layoutId="nav-indicator"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            {/* Profile dropdown */}
            <div className="relative" ref={profileRef}>
              <motion.button
                onClick={() => setProfileOpen(!profileOpen)}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 p-1 pr-2 rounded-xl hover:bg-dark-100/60 dark:hover:bg-dark-800/60 transition-all"
              >
                <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white text-xs font-bold">
                  {getInitials(user?.name)}
                </div>
                <span className="hidden sm:block text-sm font-medium text-dark-700 dark:text-dark-300 max-w-[80px] truncate">
                  {user?.name?.split(' ')[0]}
                </span>
                <IoChevronDown className={`w-3.5 h-3.5 text-dark-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
              </motion.button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-56 biq-card p-1.5 shadow-lg"
                  >
                    <div className="px-3 py-2.5 mb-1">
                      <p className="text-sm font-semibold text-dark-800 dark:text-dark-100 truncate">{user?.name}</p>
                      <p className="text-xs text-dark-400 dark:text-dark-500 truncate">{user?.email}</p>
                    </div>
                    <div className="h-px bg-dark-200 dark:bg-dark-700 mx-2 mb-1" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-danger-500 hover:bg-danger-500/8 transition-all"
                    >
                      <IoLogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Button */}
            <motion.button
              onClick={() => setMobileOpen(!mobileOpen)}
              whileTap={{ scale: 0.95 }}
              className="md:hidden p-2 rounded-lg text-dark-500 dark:text-dark-400 hover:bg-dark-100 dark:hover:bg-dark-800"
            >
              {mobileOpen ? <IoClose className="w-5 h-5" /> : <IoMenu className="w-5 h-5" />}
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
            <div className="p-3 space-y-0.5">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.to;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-primary-500/8 text-primary-600 dark:text-primary-400'
                        : 'text-dark-600 dark:text-dark-300 hover:bg-dark-100 dark:hover:bg-dark-800'
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                    {link.label}
                  </Link>
                );
              })}
              <div className="h-px bg-dark-200 dark:bg-dark-700 my-1" />
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-danger-500 hover:bg-danger-500/8 transition-all w-full"
              >
                <IoLogOut className="w-4.5 h-4.5" />
                Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
