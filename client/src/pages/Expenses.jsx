import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  MdAdd, MdEdit, MdDelete, MdSearch, MdFilterList,
  MdCheckBox, MdCheckBoxOutlineBlank, MdDeleteSweep,
  MdArrowUpward, MdArrowDownward, MdClose, MdCalendarToday,
  MdContentCopy, MdReceipt, MdTrendingUp
} from 'react-icons/md';
import api from '../api/axios';
import ExpenseModal from '../components/ExpenseModal';
import ExportDropdown from '../components/ExportDropdown';
import { CATEGORIES, getCategoryConfig } from '../utils/categories';
import toast from 'react-hot-toast';

const ALL_CATEGORIES = ['All Categories', ...CATEGORIES];

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1, limit: 10 });
  
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [sortField, setSortField] = useState('-date');
  const [selectedIds, setSelectedIds] = useState(new Set());
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);

  // Quick stats
  const [quickStats, setQuickStats] = useState(null);

  const getDateRange = useCallback(() => {
    if (dateFilter === 'custom') {
      return { startDate: customStart ? new Date(customStart).toISOString() : undefined, endDate: customEnd ? new Date(customEnd + 'T23:59:59').toISOString() : undefined };
    }
    const now = new Date();
    let startDate;
    if (dateFilter === 'last7days') startDate = new Date(new Date().setDate(now.getDate() - 7));
    else if (dateFilter === 'last30days') startDate = new Date(new Date().setDate(now.getDate() - 30));
    else if (dateFilter === 'thismonth') startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    else if (dateFilter === 'lastmonth') {
      return { startDate: new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString(), endDate: new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59).toISOString() };
    }
    return { startDate: startDate?.toISOString() };
  }, [dateFilter, customStart, customEnd]);

  const fetchExpenses = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      let query = `/expenses?page=${page}&limit=10&sort=${sortField}`;
      if (search) query += `&search=${encodeURIComponent(search)}`;
      if (category && category !== 'All Categories') query += `&category=${encodeURIComponent(category)}`;
      const { startDate, endDate } = getDateRange();
      if (startDate) query += `&startDate=${startDate}`;
      if (endDate) query += `&endDate=${endDate}`;

      const res = await api.get(query);
      setExpenses(res.expenses);
      setPagination(res.pagination);
      setSelectedIds(new Set());
    } catch { toast.error('Failed to load expenses'); }
    finally { setLoading(false); }
  }, [search, category, sortField, getDateRange]);

  // Fetch quick stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/analytics/summary');
        setQuickStats(res);
      } catch { /* ignore */ }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchExpenses(1), 400);
    return () => clearTimeout(timer);
  }, [search, category, dateFilter, customStart, customEnd, sortField, fetchExpenses]);

  const handleDelete = async (id) => {
    if (window.confirm('Delete this expense?')) {
      try { await api.delete(`/expenses/${id}`); toast.success('Expense deleted'); fetchExpenses(pagination.page); }
      catch { toast.error('Failed to delete'); }
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!window.confirm(`Delete ${selectedIds.size} selected expense(s)?`)) return;
    try { const res = await api.post('/expenses/bulk-delete', { ids: [...selectedIds] }); toast.success(res.message); setSelectedIds(new Set()); fetchExpenses(pagination.page); }
    catch { toast.error('Bulk delete failed'); }
  };

  const handleDuplicate = (expense) => {
    setSelectedExpense({ ...expense, _id: undefined, date: new Date().toISOString() });
    setIsModalOpen(true);
  };

  const toggleSelect = (id) => { setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; }); };
  const toggleSelectAll = () => { selectedIds.size === expenses.length ? setSelectedIds(new Set()) : setSelectedIds(new Set(expenses.map(e => e._id))); };
  const handleSort = (field) => { setSortField(prev => prev === field ? `-${field}` : prev === `-${field}` ? field : field); };

  const SortIcon = ({ field }) => {
    if (sortField === field) return <MdArrowUpward className="w-3.5 h-3.5 text-primary-400" />;
    if (sortField === `-${field}`) return <MdArrowDownward className="w-3.5 h-3.5 text-primary-400" />;
    return <span className="w-3.5 h-3.5 opacity-0 group-hover:opacity-30 transition-opacity">↕</span>;
  };

  const handleEdit = (expense) => { setSelectedExpense(expense); setIsModalOpen(true); };
  const handleAddNew = () => { setSelectedExpense(null); setIsModalOpen(true); };
  const clearFilters = () => { setSearch(''); setCategory(''); setDateFilter(''); setCustomStart(''); setCustomEnd(''); };
  const hasFilters = search || (category && category !== 'All Categories') || dateFilter;

  const activeFilters = {};
  if (search) activeFilters.search = search;
  if (category && category !== 'All Categories') activeFilters.category = category;
  const { startDate: sd, endDate: ed } = getDateRange();
  if (sd) activeFilters.startDate = sd;
  if (ed) activeFilters.endDate = ed;

  const pageTotal = expenses.reduce((s, e) => s + e.amount, 0);
  const startItem = (pagination.page - 1) * (pagination.limit || 10) + 1;
  const endItem = Math.min(pagination.page * (pagination.limit || 10), pagination.total);

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto h-full flex flex-col relative z-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-6 gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Expenses</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Manage and track all your transactions</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {selectedIds.size > 0 && (
            <motion.button initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              onClick={handleBulkDelete} className="btn bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 gap-1.5">
              <MdDeleteSweep className="w-5 h-5" /> <span className="hidden md:block">Delete ({selectedIds.size})</span>
            </motion.button>
          )}
          <ExportDropdown currentPageExpenses={expenses} filters={activeFilters} />
          <button onClick={handleAddNew} className="btn btn-primary gap-1.5">
            <MdAdd className="w-5 h-5" /> <span className="hidden md:block">Add Expense</span>
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      {quickStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
          <div className="card-glass p-4 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary-500 to-emerald-400 text-white"><MdReceipt className="w-4 h-4" /></div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">This Month</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">₹{quickStats.currentMonth?.total?.toFixed(0) || '0'}</p>
            </div>
          </div>
          <div className="card-glass p-4 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-white"><MdCalendarToday className="w-4 h-4" /></div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Today</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">₹{quickStats.today?.total?.toFixed(0) || '0'}</p>
            </div>
          </div>
          <div className="card-glass p-4 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-violet-500 to-purple-400 text-white"><MdTrendingUp className="w-4 h-4" /></div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Avg/Txn</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">₹{quickStats.currentMonth?.average?.toFixed(0) || '0'}</p>
            </div>
          </div>
          <div className="card-glass p-4 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 to-orange-400 text-white"><MdReceipt className="w-4 h-4" /></div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Transactions</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">{quickStats.currentMonth?.count || 0}</p>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input type="text" placeholder="Search notes, categories, amounts..." className="input pl-10"
              value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="md:col-span-3 relative">
            <MdFilterList className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 z-10" />
            <select className="input pl-10" value={category} onChange={(e) => setCategory(e.target.value)}>
              {ALL_CATEGORIES.map(cat => {
                const cfg = cat !== 'All Categories' ? getCategoryConfig(cat) : null;
                return <option key={cat} value={cat}>{cfg ? `${cfg.emoji} ${cat}` : cat}</option>;
              })}
            </select>
          </div>
          <div className="md:col-span-3">
            <select className="input" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
              <option value="">All Time</option>
              <option value="last7days">Last 7 Days</option>
              <option value="last30days">Last 30 Days</option>
              <option value="thismonth">This Month</option>
              <option value="lastmonth">Last Month</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
          {hasFilters && (
            <div className="md:col-span-2 flex items-center">
              <button onClick={clearFilters} className="text-xs text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 flex items-center gap-1 transition-colors font-medium">
                <MdClose className="w-4 h-4" /> Clear all
              </button>
            </div>
          )}
        </div>
        {dateFilter === 'custom' && (
          <div className="flex flex-wrap gap-3 mt-3 pt-3 border-t border-slate-100 dark:border-dark-border/50 items-center animate-slide-down">
            <MdCalendarToday className="w-4 h-4 text-slate-400" />
            <input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="input w-auto text-sm py-1.5" />
            <span className="text-slate-400 text-sm">to</span>
            <input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="input w-auto text-sm py-1.5" />
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card flex-1 flex flex-col min-h-[400px] animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/60 dark:border-dark-border/60 bg-slate-50/80 dark:bg-slate-800/30">
                <th className="px-4 py-3.5 w-10">
                  <button onClick={toggleSelectAll} className="text-slate-400 hover:text-primary-500 transition-colors">
                    {expenses.length > 0 && selectedIds.size === expenses.length ? <MdCheckBox className="w-5 h-5 text-primary-500" /> : <MdCheckBoxOutlineBlank className="w-5 h-5" />}
                  </button>
                </th>
                {[['date', 'Date'], ['category', 'Category'], [null, 'Notes'], ['amount', 'Amount']].map(([field, label]) => (
                  <th key={label} className={`px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 ${field ? 'cursor-pointer select-none group' : ''} ${label === 'Amount' ? 'text-right' : ''}`}
                    onClick={field ? () => handleSort(field) : undefined}>
                    <span className={`flex items-center gap-1 ${label === 'Amount' ? 'justify-end' : ''}`}>
                      {label} {field && <SortIcon field={field} />}
                    </span>
                  </th>
                ))}
                <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="p-12 text-center"><div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500"></div></td></tr>
              ) : expenses.length === 0 ? (
                <tr><td colSpan="6" className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400"><MdReceipt className="w-8 h-8" /></div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">No expenses found</p>
                    <p className="text-sm text-slate-400 dark:text-slate-500">Try adjusting your filters or add a new expense</p>
                  </div>
                </td></tr>
              ) : (
                <>
                  {expenses.map((expense, i) => {
                    const cfg = getCategoryConfig(expense.category);
                    return (
                      <motion.tr initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                        key={expense._id}
                        className={`border-b border-slate-100/80 dark:border-dark-border/30 hover:bg-slate-50/80 dark:hover:bg-slate-800/20 transition-colors ${selectedIds.has(expense._id) ? 'bg-primary-50/40 dark:bg-primary-900/10' : ''}`}>
                        <td className="px-4 py-3.5">
                          <button onClick={() => toggleSelect(expense._id)} className="text-slate-400 hover:text-primary-500 transition-colors">
                            {selectedIds.has(expense._id) ? <MdCheckBox className="w-5 h-5 text-primary-500" /> : <MdCheckBoxOutlineBlank className="w-5 h-5" />}
                          </button>
                        </td>
                        <td className="px-4 py-3.5 text-sm text-slate-700 dark:text-slate-300 whitespace-nowrap font-medium">
                          {new Date(expense.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${cfg.bg} ${cfg.text} border ${cfg.border}`}>
                            <span>{cfg.emoji}</span> {expense.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-sm text-slate-500 dark:text-slate-400 truncate max-w-[200px] md:max-w-xs">
                          {expense.notes || <span className="text-slate-300 dark:text-slate-600 italic">No notes</span>}
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <span className="text-sm font-bold text-slate-800 dark:text-white">₹{expense.amount.toFixed(2)}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex justify-center gap-1">
                            <button onClick={() => handleDuplicate(expense)} title="Duplicate"
                              className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                              <MdContentCopy className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleEdit(expense)} title="Edit"
                              className="p-1.5 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors">
                              <MdEdit className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(expense._id)} title="Delete"
                              className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                              <MdDelete className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                  {/* Summary row */}
                  <tr className="bg-gradient-to-r from-slate-50 to-slate-100/50 dark:from-slate-800/30 dark:to-slate-800/10 border-t-2 border-slate-200/60 dark:border-dark-border/60">
                    <td colSpan="4" className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Page Total · {expenses.length} item{expenses.length !== 1 ? 's' : ''}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-800 dark:text-white whitespace-nowrap">₹{pageTotal.toFixed(2)}</td>
                    <td></td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {!loading && pagination.pages > 1 && (
          <div className="flex items-center justify-between px-6 py-3.5 mt-auto border-t border-slate-200/60 dark:border-dark-border/60">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Showing <span className="text-slate-700 dark:text-slate-300">{startItem}–{endItem}</span> of <span className="text-slate-700 dark:text-slate-300">{pagination.total}</span>
            </span>
            <div className="flex gap-1.5">
              <button disabled={pagination.page === 1} onClick={() => fetchExpenses(pagination.page - 1)}
                className="btn btn-secondary text-xs px-3 py-1.5">Previous</button>
              {/* Page numbers */}
              {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                let p;
                if (pagination.pages <= 5) p = i + 1;
                else if (pagination.page <= 3) p = i + 1;
                else if (pagination.page >= pagination.pages - 2) p = pagination.pages - 4 + i;
                else p = pagination.page - 2 + i;
                return (
                  <button key={p} onClick={() => fetchExpenses(p)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${p === pagination.page
                      ? 'bg-primary-500 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                    {p}
                  </button>
                );
              })}
              <button disabled={pagination.page === pagination.pages} onClick={() => fetchExpenses(pagination.page + 1)}
                className="btn btn-secondary text-xs px-3 py-1.5">Next</button>
            </div>
          </div>
        )}
      </div>

      <ExpenseModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        onSaved={() => { fetchExpenses(pagination.page); /* refresh stats */ }}
        expense={selectedExpense} />
    </div>
  );
};

export default Expenses;
