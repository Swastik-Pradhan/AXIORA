import { useState, useEffect, useCallback } from 'react';
import { MdAdd, MdNavigateBefore, MdNavigateNext, MdAccountBalanceWallet, MdTrendingDown, MdSavings, MdPieChart } from 'react-icons/md';
import { motion } from 'framer-motion';
import api from '../api/axios';
import BudgetCard from '../components/BudgetCard';
import BudgetModal from '../components/BudgetModal';
import toast from 'react-hot-toast';

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const Budgets = () => {
  const date = new Date();
  const [month, setMonth] = useState(date.getMonth() + 1);
  const [year, setYear] = useState(date.getFullYear());
  
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState(null);

  const fetchBudgets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(`/budgets?month=${month}&year=${year}`);
      setBudgets(res.budgets);
    } catch (error) {
      toast.error('Failed to load budgets');
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const changeMonth = (offset) => {
    let newMonth = month + offset;
    let newYear = year;
    
    if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    }
    
    setMonth(newMonth);
    setYear(newYear);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this budget limit?')) {
      try {
        await api.delete(`/budgets/${id}`);
        toast.success('Budget deleted');
        fetchBudgets();
      } catch (error) {
        toast.error('Failed to delete budget');
      }
    }
  };

  const handleEdit = (budget) => {
    setSelectedBudget(budget);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setSelectedBudget(null);
    setIsModalOpen(true);
  };

  // Summary stats across all budgets for the selected month
  const totalBudgeted = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const totalRemaining = Math.max(0, totalBudgeted - totalSpent);
  const overallPercentage = totalBudgeted > 0 ? Math.round((totalSpent / totalBudgeted) * 100) : 0;

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-6 gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Budgets</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Set monthly spending limits by category</p>
        </div>
        
        <button onClick={handleAddNew} className="btn btn-primary gap-1.5">
          <MdAdd className="w-5 h-5" />
          <span>Set Budget Limit</span>
        </button>
      </div>

      {/* Month Selector */}
      <div className="card-glass p-3 mb-6 flex justify-between items-center max-w-md mx-auto w-full animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
        <button 
          onClick={() => changeMonth(-1)}
          className="p-2 text-slate-600 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400 bg-white/60 hover:bg-white dark:bg-slate-800/60 dark:hover:bg-slate-800 rounded-xl transition-all shadow-sm"
          title="Previous Month"
        >
          <MdNavigateBefore className="w-5 h-5" />
        </button>
        <div className="text-base font-bold text-slate-800 dark:text-white text-center flex-1">
          {monthNames[month - 1]} {year}
        </div>
        <button 
          onClick={() => changeMonth(1)}
          className="p-2 text-slate-600 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400 bg-white/60 hover:bg-white dark:bg-slate-800/60 dark:hover:bg-slate-800 rounded-xl transition-all shadow-sm"
          title="Next Month"
        >
          <MdNavigateNext className="w-5 h-5" />
        </button>
      </div>

      {/* Monthly Overview Stats Bar */}
      {budgets.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="card-glass p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary-500 to-emerald-400 text-white shadow-sm">
              <MdAccountBalanceWallet className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Budgeted</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">₹{totalBudgeted.toFixed(0)}</p>
            </div>
          </div>
          <div className="card-glass p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-400 text-white shadow-sm">
              <MdTrendingDown className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Spent</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">₹{totalSpent.toFixed(0)}</p>
            </div>
          </div>
          <div className="card-glass p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-white shadow-sm">
              <MdSavings className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Remaining</p>
              <p className={`text-lg font-bold ${totalRemaining === 0 ? 'text-red-500' : 'text-slate-800 dark:text-white'}`}>
                ₹{totalRemaining.toFixed(0)}
              </p>
            </div>
          </div>
          <div className="card-glass p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-purple-400 text-white shadow-sm">
              <MdPieChart className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Overall Used</p>
              <p className={`text-lg font-bold ${overallPercentage >= 100 ? 'text-red-500' : overallPercentage >= 80 ? 'text-amber-500' : 'text-slate-800 dark:text-white'}`}>
                {overallPercentage}%
              </p>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      ) : budgets.length === 0 ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="card p-12 flex flex-col items-center justify-center text-center my-auto">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-emerald-400 text-white rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-primary-500/20">
            <MdAdd className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">No Budgets Set</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-md text-sm">
            You haven't set any budget limits for <span className="font-semibold text-slate-700 dark:text-slate-300">{monthNames[month - 1]} {year}</span>. Keep category limits to track your spending goals.
          </p>
          <button onClick={handleAddNew} className="btn btn-primary gap-1.5">
            <MdAdd className="w-5 h-5" />
            <span>Set First Budget</span>
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
          {budgets.map((budget) => (
            <BudgetCard 
              key={budget._id} 
              budget={budget} 
              onDelete={handleDelete} 
              onEdit={handleEdit} 
            />
          ))}
        </div>
      )}

      <BudgetModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSaved={fetchBudgets}
        budget={selectedBudget}
        month={month}
        year={year}
      />
    </div>
  );
};

export default Budgets;
