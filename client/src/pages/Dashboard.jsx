import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  MdAccountBalance, MdReceipt, MdDateRange, MdAdd, MdTrendingUp, 
  MdFileDownload, MdPieChart, MdArrowForward 
} from 'react-icons/md';
import api from '../api/axios';
import StatCard from '../components/StatCard';
import MonthlyBarChart from '../components/MonthlyBarChart';
import CategoryPieChart from '../components/CategoryPieChart';
import FinancialHealthCard from '../components/FinancialHealthCard';
import RecentTransactionsFeed from '../components/RecentTransactionsFeed';
import ExpenseModal from '../components/ExpenseModal';
import { useCurrency } from '../context/CurrencyContext';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const { symbol } = useCurrency();

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const date = new Date();
      const [summaryRes, trendsRes, categoriesRes, expensesRes, budgetsRes] = await Promise.all([
        api.get('/analytics/summary'),
        api.get('/analytics/monthly'),
        api.get('/analytics/categories'),
        api.get('/expenses?limit=6&page=1&sort=-date'),
        api.get(`/budgets?month=${date.getMonth() + 1}&year=${date.getFullYear()}`)
      ]);
      setSummary(summaryRes);
      setTrends(trendsRes.trends);
      setCategories(categoriesRes.breakdown);
      setRecentExpenses(expensesRes.expenses || []);
      setBudgets(budgetsRes.budgets || []);
    } catch { 
      toast.error('Failed to load dashboard data'); 
    } finally { 
      setLoading(false); 
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // 100% REAL CSV export for the current month directly from the dashboard
  const handleExportMonth = async () => {
    setExporting(true);
    try {
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

      const res = await api.get(`/expenses/export?startDate=${firstDay}&endDate=${lastDay}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `axiora-${now.toLocaleString('default', { month: 'short' }).toLowerCase()}-${now.getFullYear()}-report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Current month's CSV report downloaded");
    } catch (error) {
      toast.error('Failed to download CSV report');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };
  const itemVariants = { hidden: { y: 15, opacity: 0 }, visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 120, damping: 15 } } };

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Bar with Title and Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <span>Dashboard Overview</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-semibold border border-primary-200 dark:border-primary-800/40">
              Live Insights
            </span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Real-time algorithmic analysis of your spending and budget discipline</p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button 
            onClick={handleExportMonth}
            disabled={exporting}
            className="btn btn-secondary gap-1.5 text-xs py-2 px-3 shadow-sm"
            title="Download this month's transactions as CSV"
          >
            {exporting ? (
              <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <MdFileDownload className="w-4 h-4 text-primary-500" />
            )}
            <span>Export Month CSV</span>
          </button>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn btn-primary gap-1.5 shadow-md shadow-primary-500/20"
          >
            <MdAdd className="w-5 h-5" />
            <span>New Expense</span>
          </button>
        </div>
      </div>

      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
        {/* 100% Real Algorithmic Financial Health Score & Smart AI Advisor Widget */}
        <motion.div variants={itemVariants}>
          <FinancialHealthCard 
            summary={summary} 
            categories={categories} 
            budgets={budgets} 
          />
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <motion.div variants={itemVariants}>
            <StatCard 
              title="This Month's Spending" 
              value={summary?.currentMonth?.total?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'} 
              prefix={symbol}
              trend={summary?.changePercent}
              icon={<MdAccountBalance className="w-6 h-6" />}
              gradient="from-primary-500 to-emerald-400"
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard 
              title="Today's Expenses" 
              value={summary?.today?.total?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'} 
              prefix={symbol}
              icon={<MdDateRange className="w-6 h-6" />}
              gradient="from-blue-500 to-cyan-400"
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard 
              title="Transactions (Month)" 
              value={summary?.currentMonth?.count || 0} 
              icon={<MdReceipt className="w-6 h-6" />}
              gradient="from-violet-500 to-purple-400"
            />
          </motion.div>
        </div>

        {/* Charts & Recent Activity Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Spending Trends Chart (7 cols on lg) */}
          <motion.div variants={itemVariants} className="card p-6 lg:col-span-7 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white mb-1">Monthly Spending Trends</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">Comparison of your expenditure across recent months</p>
            </div>
            <MonthlyBarChart data={trends} />
          </motion.div>

          {/* Recent Activity Feed (5 cols on lg) */}
          <motion.div variants={itemVariants} className="lg:col-span-5 flex flex-col">
            <RecentTransactionsFeed 
              expenses={recentExpenses} 
              onAddExpense={() => setIsModalOpen(true)} 
            />
          </motion.div>
        </div>

        {/* Category Breakdown Chart */}
        <motion.div variants={itemVariants} className="card p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-1">Category Spending Distribution</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">Breakdown of where your money went this month</p>
          </div>
          <CategoryPieChart data={categories} />
        </motion.div>
      </motion.div>

      <ExpenseModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSaved={fetchDashboardData} 
      />
    </div>
  );
};

export default Dashboard;
