import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  MdAdd, 
  MdEdit, 
  MdDelete, 
  MdSearch,
  MdFilterList,
  MdFileDownload
} from 'react-icons/md';
import api from '../api/axios';
import ExpenseModal from '../components/ExpenseModal';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'All Categories',
  'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
  'Bills & Utilities', 'Healthcare', 'Education', 'Travel',
  'Groceries', 'Rent', 'Insurance', 'Savings', 'Investments',
  'Personal Care', 'Gifts & Donations', 'Other'
];

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });
  
  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [dateFilter, setDateFilter] = useState(''); // last7days, last30days, thismonth
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);

  const fetchExpenses = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      let query = `/expenses?page=${page}&limit=10`;
      
      if (search) query += `&search=${search}`;
      if (category && category !== 'All Categories') query += `&category=${category}`;
      
      if (dateFilter) {
        const now = new Date();
        let startDate;
        if (dateFilter === 'last7days') {
          startDate = new Date(now.setDate(now.getDate() - 7));
        } else if (dateFilter === 'last30days') {
          startDate = new Date(now.setDate(now.getDate() - 30));
        } else if (dateFilter === 'thismonth') {
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        }
        if (startDate) query += `&startDate=${startDate.toISOString()}`;
      }

      const res = await api.get(query);
      setExpenses(res.expenses);
      setPagination(res.pagination);
    } catch (error) {
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, [search, category, dateFilter]);

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      fetchExpenses(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search, category, dateFilter, fetchExpenses]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await api.delete(`/expenses/${id}`);
        toast.success('Expense deleted');
        fetchExpenses(pagination.page);
      } catch (error) {
        toast.error('Failed to delete expense');
      }
    }
  };

  const handleEdit = (expense) => {
    setSelectedExpense(expense);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setSelectedExpense(null);
    setIsModalOpen(true);
  };

  const downloadCSV = () => {
    if (expenses.length === 0) return toast.error('No data to export');
    
    const headers = ['Date', 'Category', 'Amount', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...expenses.map(e => [
        new Date(e.date).toLocaleDateString(),
        `"${e.category}"`,
        e.amount,
        `"${e.notes || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `axiora-expenses-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto h-full flex flex-col relativez-0">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Expenses</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and track your transactions</p>
        </div>
        
        <div className="flex gap-3">
          <button onClick={downloadCSV} className="btn bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200">
            <MdFileDownload className="w-5 h-5 md:mr-2" />
            <span className="hidden md:block">Export CSV</span>
          </button>
          <button onClick={handleAddNew} className="btn btn-primary">
            <MdAdd className="w-5 h-5 md:mr-2" />
            <span className="hidden md:block">Add Expense</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6 grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-4 relative">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search notes..." 
            className="input pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="md:col-span-4 relative">
          <MdFilterList className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <select 
            className="input pl-10"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <select 
            className="input"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          >
            <option value="">All Time</option>
            <option value="last7days">Last 7 Days</option>
            <option value="last30days">Last 30 Days</option>
            <option value="thismonth">This Month</option>
          </select>
        </div>
      </div>

      {/* Expense List */}
      <div className="card flex-1 flex flex-col min-h-[400px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-slate-800/50">
                <th className="px-6 py-4 font-medium text-slate-600 dark:text-slate-300">Date</th>
                <th className="px-6 py-4 font-medium text-slate-600 dark:text-slate-300">Category</th>
                <th className="px-6 py-4 font-medium text-slate-600 dark:text-slate-300">Notes</th>
                <th className="px-6 py-4 font-medium text-slate-600 dark:text-slate-300 text-right">Amount</th>
                <th className="px-6 py-4 font-medium text-slate-600 dark:text-slate-300 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500 whitespace-nowrap">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500"></div>
                  </td>
                </tr>
              ) : expenses.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500 whitespace-nowrap">
                    No expenses found matching your criteria.
                  </td>
                </tr>
              ) : (
                expenses.map((expense) => (
                  <motion.tr 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    key={expense._id}
                    className="border-b border-slate-100 dark:border-dark-border/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="px-6 py-4 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {new Date(expense.date).toLocaleDateString(undefined, {
                        year: 'numeric', month: 'short', day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      <span className="bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 px-2 py-1 rounded text-xs font-medium border border-primary-100 dark:border-primary-800/50">
                        {expense.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400 truncate max-w-[200px] md:max-w-xs">
                      {expense.notes || '-'}
                    </td>
                    <td className="px-6 py-4 text-slate-800 dark:text-slate-200 font-medium text-right whitespace-nowrap">
                      ₹{expense.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button 
                          onClick={() => handleEdit(expense)}
                          className="p-2 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                        >
                          <MdEdit className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDelete(expense._id)}
                          className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                          <MdDelete className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {!loading && pagination.pages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 mt-auto border-t border-slate-200 dark:border-dark-border">
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Showing page {pagination.page} of {pagination.pages}
            </span>
            <div className="flex gap-2">
              <button 
                disabled={pagination.page === 1}
                onClick={() => fetchExpenses(pagination.page - 1)}
                className="btn btn-secondary text-sm px-3 py-1"
              >
                Previous
              </button>
              <button 
                disabled={pagination.page === pagination.pages}
                onClick={() => fetchExpenses(pagination.page + 1)}
                className="btn btn-secondary text-sm px-3 py-1"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <ExpenseModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSaved={() => fetchExpenses(pagination.page)}
        expense={selectedExpense}
      />
    </div>
  );
};

export default Expenses;
