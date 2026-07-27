import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  MdAccountBalanceWallet, MdEmail, MdLock, MdAutoAwesome, 
  MdSecurity, MdTrendingUp, MdFlashOn, MdArrowForward 
} from 'react-icons/md';
import api from '../api/axios';
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    await login(email, password);
    setIsSubmitting(false);
  };

  // One-Click Demo Login: Automatically logs in or registers demo account if needed
  const handleDemoLogin = async () => {
    setIsDemoLoading(true);
    const demoEmail = 'demo@axiora.app';
    const demoPassword = 'password123';

    try {
      // First try logging in directly via api to avoid error toast if account doesn't exist yet
      try {
        const data = await api.post('/auth/login', { email: demoEmail, password: demoPassword });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = '/';
        return;
      } catch {
        // Not registered yet, register now and log in
        await api.post('/auth/register', {
          name: 'Demo Account',
          email: demoEmail,
          password: demoPassword
        });
        await login(demoEmail, demoPassword);
        toast.success('Demo account initialized!');
      }
    } catch (err) {
      toast.error('Could not start demo session');
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex">
      {/* Left Column: Authentic Fintech Hero Showcase (Hidden on small screens) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-primary-950 p-12 flex-col justify-between border-r border-slate-800">
        {/* Decorative ambient lighting */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-10 right-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex items-center gap-3 relative z-10">
          <div className="bg-gradient-to-br from-primary-500 to-emerald-400 text-white p-2.5 rounded-2xl shadow-lg shadow-primary-500/30">
            <MdAccountBalanceWallet className="w-6 h-6" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
            Axiora
          </span>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/30 text-primary-400 text-xs font-semibold">
            <MdAutoAwesome className="w-3.5 h-3.5" />
            <span>Next-Gen Financial Intelligence</span>
          </div>
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-white">
            Master your cash flow with precision & AI-driven insights.
          </h2>
          <p className="text-slate-400 text-base leading-relaxed">
            Axiora brings enterprise-grade financial tracking, instant multi-format CSV exports, and real-time budget health metrics to your personal finance dashboard.
          </p>

          {/* Fintech Preview Cards */}
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/50 backdrop-blur-sm space-y-2">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 w-fit">
                <MdTrendingUp className="w-5 h-5" />
              </div>
              <p className="text-sm font-bold text-white">Smart Burn Rate</p>
              <p className="text-xs text-slate-400">Real-time daily velocity & end-of-month projections.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/50 backdrop-blur-sm space-y-2">
              <div className="p-2 rounded-xl bg-primary-500/20 text-primary-400 w-fit">
                <MdSecurity className="w-5 h-5" />
              </div>
              <p className="text-sm font-bold text-white">Multi-Mode Exports</p>
              <p className="text-xs text-slate-400">Download filtered, date-ranged, or full audit CSVs.</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 relative z-10">
          <span>© 2026 Axiora Technologies Inc.</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
            <span>All systems operational</span>
          </span>
        </div>
      </div>

      {/* Right Column: Sign In Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-slate-950">
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md space-y-7"
        >
          {/* Mobile Logo Header */}
          <div className="flex lg:hidden items-center gap-3 mb-6">
            <div className="bg-gradient-to-br from-primary-500 to-emerald-400 text-white p-2 rounded-xl shadow-md">
              <MdAccountBalanceWallet className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-white">Axiora</span>
          </div>

          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Sign in to your account</h1>
            <p className="text-slate-400 text-sm mt-2">
              Welcome back! Please enter your credentials to continue.
            </p>
          </div>

          {/* One-Click Demo Login Button */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-primary-950/80 via-slate-900 to-primary-950/80 border border-primary-500/30 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-primary-400 uppercase tracking-wider flex items-center gap-1.5">
                <MdFlashOn className="w-4 h-4" />
                <span>Instant Sandbox Access</span>
              </span>
              <span className="text-[10px] bg-primary-500/20 text-primary-300 px-2 py-0.5 rounded-full font-semibold">
                No typing required
              </span>
            </div>
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={isDemoLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-primary-600 to-emerald-500 hover:from-primary-500 hover:to-emerald-400 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 group active:scale-[0.98]"
            >
              {isDemoLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Launch Live Demo Session</span>
                  <MdArrowForward className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>

          <div className="relative flex items-center justify-center my-6">
            <div className="border-t border-slate-800 w-full"></div>
            <span className="bg-slate-950 px-3 text-xs text-slate-500 uppercase font-bold tracking-wider">
              Or sign in with email
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <MdEmail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-all"
                  placeholder="name@company.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <MdLock className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition-all active:scale-[0.98] border border-slate-700"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
              ) : (
                'Sign In with Password'
              )}
            </button>
          </form>

          <div className="text-center text-sm text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300 font-semibold transition-colors">
              Create a free account
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
