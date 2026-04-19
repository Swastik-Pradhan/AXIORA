import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { MdMenu, MdDarkMode, MdLightMode, MdPerson } from 'react-icons/md';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  return (
    <header className="h-16 bg-white dark:bg-dark-card border-b border-slate-200 dark:border-dark-border flex items-center justify-between px-4 lg:px-8 z-30 transition-colors duration-300">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
        >
          <MdMenu className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-200 hidden sm:block">
          Welcome back, {user?.name?.split(' ')[0]}! 👋
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle dark mode"
        >
          {darkMode ? <MdLightMode className="w-5 h-5" /> : <MdDarkMode className="w-5 h-5" />}
        </button>
        
        <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-dark-border">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{user?.name}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</span>
          </div>
          <div className="h-10 w-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-800">
            <MdPerson className="w-6 h-6" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
