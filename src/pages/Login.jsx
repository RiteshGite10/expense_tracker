import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoMail, IoLockClosed, IoPerson, IoEye, IoEyeOff } from 'react-icons/io5';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

export default function Login() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const { isDark } = useTheme();
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegister) {
        if (!form.name.trim()) { setError('Please enter your name.'); setLoading(false); return; }
        await register(form.name, form.email, form.password);
      } else {
        await login(form.email, form.password);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setError('');
  };

  return (
    <div className={`min-h-screen flex ${isDark ? 'bg-dark-950' : 'bg-dark-50'}`}>
      {/* Left decorative panel - desktop only */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden gradient-bg items-center justify-center">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 rounded-full border border-white/30" />
          <div className="absolute bottom-32 right-16 w-48 h-48 rounded-full border border-white/20" />
          <div className="absolute top-1/2 left-1/3 w-96 h-96 rounded-full border border-white/10" />
        </div>
        <div className="relative z-10 text-center px-12">
          <div className="w-20 h-20 rounded-2xl bg-white/15 flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
            <span className="text-white text-4xl font-black">B</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-3 tracking-tight">Budget IQ</h2>
          <p className="text-white/70 text-lg max-w-sm mx-auto leading-relaxed">
            Smart expense tracking powered by AI. Take control of your finances.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 relative">
        <div className="absolute top-4 right-4 z-10">
          <ThemeToggle />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center mx-auto mb-3 shadow-lg shadow-primary-500/20">
              <span className="text-white text-2xl font-black">B</span>
            </div>
            <h1 className="text-2xl font-bold text-dark-900 dark:text-white tracking-tight">
              Budget<span className="text-primary-500">IQ</span>
            </h1>
          </div>

          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-dark-900 dark:text-white tracking-tight">
              {isRegister ? 'Create account' : 'Welcome back'}
            </h1>
            <p className="text-dark-400 dark:text-dark-500 text-sm mt-1">
              {isRegister ? 'Start tracking your expenses today' : 'Sign in to continue to Budget IQ'}
            </p>
          </div>

          {/* Tab Toggle */}
          <div className="flex bg-dark-100 dark:bg-dark-800 rounded-xl p-1 mb-5">
            <button
              onClick={() => { setIsRegister(false); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                !isRegister ? 'bg-white dark:bg-dark-700 shadow-sm text-dark-900 dark:text-white' : 'text-dark-400'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsRegister(true); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                isRegister ? 'bg-white dark:bg-dark-700 shadow-sm text-dark-900 dark:text-white' : 'text-dark-400'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-xl bg-danger-500/8 border border-danger-500/20 text-danger-500 text-sm text-center"
            >
              {error}
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-1.5 block">Full Name</label>
                <div className="relative">
                  <IoPerson className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                  <input
                    id="register-name"
                    type="text"
                    value={form.name}
                    onChange={handleChange('name')}
                    placeholder="John Doe"
                    className="biq-input pl-10"
                  />
                </div>
              </motion.div>
            )}

            <div>
              <label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-1.5 block">Email</label>
              <div className="relative">
                <IoMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                <input
                  id="login-email"
                  type="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="you@email.com"
                  required
                  className="biq-input pl-10"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-1.5 block">Password</label>
              <div className="relative">
                <IoLockClosed className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange('password')}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="biq-input pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600 dark:hover:text-dark-200"
                >
                  {showPassword ? <IoEyeOff className="w-4 h-4" /> : <IoEye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <motion.button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="w-full biq-btn biq-btn-primary py-3 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
              whileTap={{ scale: 0.98 }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.span
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full inline-block"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                  />
                  {isRegister ? 'Creating Account...' : 'Signing In...'}
                </span>
              ) : (
                isRegister ? 'Create Account' : 'Sign In'
              )}
            </motion.button>
          </form>

          <p className="text-center text-xs text-dark-400 mt-6">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => { setIsRegister(!isRegister); setError(''); }}
              className="text-primary-500 hover:text-primary-600 font-semibold"
            >
              {isRegister ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
