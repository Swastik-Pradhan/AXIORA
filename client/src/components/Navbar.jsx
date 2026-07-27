import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';
import { MdMenu, MdDarkMode, MdLightMode, MdAttachMoney } from 'react-icons/md';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const { currency, setCurrency, currencies } = useCurrency();

  return (
    <header className="h-16 bg-white/80 dark:bg-dark-card/80 backdrop-blur-xl border-b border-slate-200/60 dark:border-dark-border/60 flex items-center justify-between px-4 lg:px-8 z-30 transition-colors duration-300">
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors">
          <MdMenu className="w-6 h-6" />
        </button>
        <div className="hidden sm:block">
          <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
            Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>! 👋
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Currency Switcher Pill */}
        <div className="flex items-center bg-slate-100/80 dark:bg-slate-800/80 rounded-xl p-1 border border-slate-200/60 dark:border-slate-700/60">
          <MdAttachMoney className="w-4 h-4 text-slate-400 ml-1.5 hidden sm:block" />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="bg-transparent text-xs font-bold text-slate-700 dark:text-slate-200 py-1 px-2 rounded-lg outline-none cursor-pointer"
            title="Switch Display Currency"
          >
            {currencies.map((curr) => (
              <option key={curr} value={curr} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                {curr}
              </option>
            ))}
          </select>
        </div>

        {/* Theme Toggle */}
        <button onClick={toggleTheme}
          className="p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-all duration-200 hover:scale-105"
          aria-label="Toggle dark mode"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
          {darkMode
            ? <MdLightMode className="w-5 h-5 text-amber-400" />
            : <MdDarkMode className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
