import { MdWarning, MdEdit, MdDelete } from 'react-icons/md';
import { motion } from 'framer-motion';
import { getCategoryConfig } from '../utils/categories';

const BudgetCard = ({ budget, onDelete, onEdit }) => {
  const { category, limit, spent, percentage, exceeded } = budget;
  const cfg = getCategoryConfig(category);
  
  // Cap percentage at 100 for the progress bar visually
  const displayPercentage = Math.min(percentage, 100);
  
  const getProgressGradient = () => {
    if (percentage < 60) return 'from-emerald-500 to-green-400';
    if (percentage < 90) return 'from-amber-500 to-yellow-400';
    return 'from-red-500 to-rose-500';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      className={`card p-6 relative overflow-hidden transition-all duration-300 ${
        exceeded ? 'border-red-300 dark:border-red-900/80 shadow-md shadow-red-500/10' : ''
      }`}
    >
      {exceeded && (
        <div className="absolute top-0 right-0 px-3 py-1 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 rounded-bl-xl text-xs font-bold flex items-center gap-1" title="Budget Exceeded">
          <MdWarning className="w-4 h-4" />
          <span>EXCEEDED</span>
        </div>
      )}

      <div className="flex justify-between items-start mb-5">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-2xl ${cfg.bg} ${cfg.text} border ${cfg.border} text-xl shadow-sm`}>
            {cfg.emoji}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">{category}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <span className="font-semibold text-slate-700 dark:text-slate-300">₹{spent.toFixed(2)}</span> spent of ₹{limit.toFixed(2)}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className={`text-2xl font-extrabold ${
            exceeded ? 'text-red-500' : 'text-slate-800 dark:text-white'
          }`}>
            {percentage}%
          </span>
        </div>
      </div>

      <div className="w-full bg-slate-100 dark:bg-slate-700/60 rounded-full h-3 mb-6 overflow-hidden p-0.5 border border-slate-200/50 dark:border-slate-600/50">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${displayPercentage}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={`h-full rounded-full bg-gradient-to-r ${getProgressGradient()} shadow-sm`}
        ></motion.div>
      </div>

      <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-dark-border/50">
        <span className="text-xs text-slate-400 dark:text-slate-500">
          Remaining: <span className={`font-semibold ${limit - spent < 0 ? 'text-red-500' : 'text-emerald-500'}`}>
            ₹{Math.max(0, limit - spent).toFixed(2)}
          </span>
        </span>
        <div className="flex gap-2">
          <button 
            onClick={() => onEdit(budget)}
            className="p-1.5 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium"
            title="Edit Limit"
          >
            <MdEdit className="w-4 h-4" />
          </button>
          <button 
            onClick={() => onDelete(budget._id)}
            className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium"
            title="Delete"
          >
            <MdDelete className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default BudgetCard;
