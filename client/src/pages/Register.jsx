import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  MdAccountBalanceWallet, MdEmail, MdLock, MdPerson, MdAutoAwesome, 
  MdCheckCircle, MdArrowForward, MdSecurity, MdTrendingUp 
} from 'react-icons/md';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    await register(name, email, password);
    setIsSubmitting(false);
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
            <span>Join Axiora Cloud</span>
          </div>
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-white">
            Take complete control of your financial trajectory today.
          </h2>
          
          <ul className="space-y-3 pt-2 text-slate-300 text-sm">
            <li className="flex items-center gap-3">
              <MdCheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>Real-time Financial Health Score & Burn Rate AI alerts</span>
            </li>
            <li className="flex items-center gap-3">
              <MdCheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>Multi-mode CSV audits (Current page, Date ranges, Full export)</span>
            </li>
            <li className="flex items-center gap-3">
              <MdCheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>Multi-currency display support (₹ INR, $ USD, € EUR, £ GBP, ¥ JPY)</span>
            </li>
            <li className="flex items-center gap-3">
              <MdCheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>Custom category budgets with automatic exceed warnings</span>
            </li>
          </ul>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 relative z-10">
          <span>© 2026 Axiora Technologies Inc.</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
            <span>All systems operational</span>
          </span>
        </div>
      </div>

      {/* Right Column: Register Form */}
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
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Create your account</h1>
            <p className="text-slate-400 text-sm mt-2">
              Get started in under 30 seconds. No credit card required.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <MdPerson className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-all"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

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
                  placeholder="Minimum 6 characters"
                  minLength="6"
                  required
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary-600 to-emerald-500 hover:from-primary-500 hover:to-emerald-400 text-white font-bold text-sm shadow-lg shadow-primary-500/25 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Create Free Account</span>
                  <MdArrowForward className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 font-semibold transition-colors">
              Sign in here
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
