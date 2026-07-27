import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MdAdd, MdArrowForward, MdReceipt, MdOutlineAccountBalanceWallet } from 'react-icons/md';
import { getCategoryConfig } from '../utils/categories';
import { formatDateRelative } from '../utils/formatters';
import { useCurrency } from '../context/CurrencyContext';

const RecentTransactionsFeed = ({ expenses = [], onAddExpense }) => {
  const { formatAmount } = useCurrency();

  return (
    <div className="card p-6 flex flex-col h-full">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <MdReceipt className="w-5 h-5 text-primary-500" />
            <span>Recent Activity</span>
          </h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Your latest transactions</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onAddExpense}
            className="p-2 rounded-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors flex items-center gap-1 text-xs font-semibold"
            title="Quick Add Expense"
          >
            <MdAdd className="w-4 h-4" />
            <span className="hidden sm:inline">Add</span>
          </button>
          <Link 
            to="/expenses"
            className="text-xs font-semibold text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors flex items-center gap-1"
          >
            <span>View All</span>
            <MdArrowForward className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {expenses.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
          <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
            <MdOutlineAccountBalanceWallet className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">No recent transactions</p>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">Your recorded expenses will show up here instantly</p>
          <button 
            onClick={onAddExpense}
            className="btn btn-primary mt-4 text-xs px-4 py-2"
          >
            Record First Expense
          </button>
        </div>
      ) : (
        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
          {expenses.slice(0, 6).map((expense, i) => {
            const cfg = getCategoryConfig(expense.category);
            return (
              <motion.div 
                key={expense._id || i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all border border-transparent hover:border-slate-100 dark:hover:border-slate-700/50 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl ${cfg.bg} ${cfg.text} flex items-center justify-center text-lg flex-shrink-0 shadow-sm border ${cfg.border}`}>
                    {cfg.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-800 dark:text-white truncate">
                      {expense.category}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {expense.notes || <span className="italic text-slate-400">No notes</span>}
                    </p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0 ml-4">
                  <p className="text-sm font-extrabold text-slate-800 dark:text-white">
                    -{formatAmount(expense.amount)}
                  </p>
                  <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                    {formatDateRelative(expense.date)}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RecentTransactionsFeed;
