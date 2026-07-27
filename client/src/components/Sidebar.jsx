import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  MdDashboard, MdAccountBalanceWallet, MdTrackChanges, MdLogout, MdClose
} from 'react-icons/md';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { logout, user } = useAuth();
  const location = useLocation();

  const navLinks = [
    { name: 'Dashboard', path: '/', icon: <MdDashboard className="w-5 h-5" /> },
    { name: 'Expenses', path: '/expenses', icon: <MdAccountBalanceWallet className="w-5 h-5" /> },
    { name: 'Budgets', path: '/budgets', icon: <MdTrackChanges className="w-5 h-5" /> },
  ];

  return (
    <>
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={toggleSidebar} />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white/90 dark:bg-dark-card/95 backdrop-blur-xl border-r border-slate-200/60 dark:border-dark-border/60 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-slate-200/60 dark:border-dark-border/60">
            <Link to="/" className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-primary-500 to-emerald-400 text-white p-2 rounded-xl shadow-md shadow-primary-500/20">
                <MdAccountBalanceWallet className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold gradient-text">Axiora</span>
            </Link>
            <button className="lg:hidden text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200" onClick={toggleSidebar}>
              <MdClose className="w-6 h-6" />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link key={link.name} to={link.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-primary-500/10 to-emerald-500/10 text-primary-600 dark:text-primary-400 font-semibold shadow-sm border border-primary-200/50 dark:border-primary-800/30'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                  onClick={() => window.innerWidth < 1024 && toggleSidebar()}
                >
                  <span className={isActive ? 'text-primary-500' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}>{link.icon}</span>
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User info + Logout */}
          <div className="p-4 border-t border-slate-200/60 dark:border-dark-border/60 space-y-3">
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary-400 to-emerald-400 flex items-center justify-center text-white text-sm font-bold shadow-sm">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
              </div>
            </div>
            <button onClick={logout}
              className="flex items-center gap-3 px-4 py-2.5 w-full rounded-xl text-slate-500 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-all duration-200">
              <MdLogout className="w-5 h-5" />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
