import { useState, useEffect, useCallback } from 'react';
import { MdAdd, MdNavigateBefore, MdNavigateNext } from 'react-icons/md';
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

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Budgets</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Set monthly limits by category</p>
        </div>
        
        <button onClick={handleAddNew} className="btn btn-primary">
          <MdAdd className="w-5 h-5 md:mr-2" />
          <span className="hidden md:block">Set Budget Limit</span>
        </button>
      </div>

      {/* Month Selector */}
      <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-xl shadow-sm p-4 mb-8 flex justify-between items-center max-w-md mx-auto">
        <button 
          onClick={() => changeMonth(-1)}
          className="p-2 text-slate-600 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400 bg-slate-100 hover:bg-primary-50 dark:bg-slate-800 dark:hover:bg-primary-900/30 rounded-full transition-colors"
        >
          <MdNavigateBefore className="w-6 h-6" />
        </button>
        <div className="text-lg font-bold text-slate-800 dark:text-white text-center flex-1">
          {monthNames[month - 1]} {year}
        </div>
        <button 
          onClick={() => changeMonth(1)}
          className="p-2 text-slate-600 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400 bg-slate-100 hover:bg-primary-50 dark:bg-slate-800 dark:hover:bg-primary-900/30 rounded-full transition-colors"
        >
          <MdNavigateNext className="w-6 h-6" />
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      ) : budgets.length === 0 ? (
        <div className="card p-12 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 text-primary-500 rounded-full flex items-center justify-center mb-4">
            <MdAdd className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">No Budgets Set</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-md">
            You haven't set any budget limits for {monthNames[month - 1]} {year}. Track your spending goals by keeping category limits.
          </p>
          <button onClick={handleAddNew} className="btn btn-primary">
            Set First Budget
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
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
