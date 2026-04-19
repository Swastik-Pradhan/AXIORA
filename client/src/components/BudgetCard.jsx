import { MdWarning } from 'react-icons/md';
import { motion } from 'framer-motion';

const BudgetCard = ({ budget, onDelete, onEdit }) => {
  const { category, limit, spent, percentage, exceeded } = budget;
  
  // Cap percentage at 100 for the progress bar visually
  const displayPercentage = Math.min(percentage, 100);
  
  const getProgressColor = () => {
    if (percentage < 60) return 'bg-green-500';
    if (percentage < 90) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card p-5 relative overflow-hidden ${
        exceeded ? 'border-red-300 dark:border-red-900 shadow-sm shadow-red-500/10' : ''
      }`}
    >
      {exceeded && (
        <div className="absolute top-0 right-0 p-2 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 rounded-bl-xl group" title="Budget Exceeded">
          <MdWarning className="w-5 h-5" />
        </div>
      )}

      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">{category}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            ₹{spent.toFixed(2)} spent of ₹{limit.toFixed(2)}
          </p>
        </div>
        <div className="text-right mr-8 lg:mr-0">
          <span className={`text-xl font-bold ${
            exceeded ? 'text-red-500' : 'text-slate-800 dark:text-white'
          }`}>
            {percentage}%
          </span>
        </div>
      </div>

      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 mb-6">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${displayPercentage}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={`h-2.5 rounded-full ${getProgressColor()}`}
        ></motion.div>
      </div>

      <div className="flex gap-3 mt-auto">
        <button 
          onClick={() => onEdit(budget)}
          className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium transition-colors"
        >
          Edit Limit
        </button>
        <button 
          onClick={() => onDelete(budget._id)}
          className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-sm font-medium transition-colors ml-4"
        >
          Delete
        </button>
      </div>
    </motion.div>
  );
};

export default BudgetCard;
