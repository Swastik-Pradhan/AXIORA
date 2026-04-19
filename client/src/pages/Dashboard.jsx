import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  MdAccountBalance, 
  MdTrendingDown, 
  MdReceipt,
  MdDateRange
} from 'react-icons/md';
import api from '../api/axios';
import StatCard from '../components/StatCard';
import MonthlyBarChart from '../components/MonthlyBarChart';
import CategoryPieChart from '../components/CategoryPieChart';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [summaryRes, trendsRes, categoriesRes] = await Promise.all([
          api.get('/analytics/summary'),
          api.get('/analytics/monthly'),
          api.get('/analytics/categories')
        ]);
        
        setSummary(summaryRes);
        setTrends(trendsRes.trends);
        setCategories(categoriesRes.breakdown);
      } catch (error) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard Overview</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Here's a summary of your finances</p>
        </div>
      </div>

      <motion.div 
        variants={containerVariants} 
        initial="hidden" 
        animate="visible"
        className="space-y-6"
      >
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div variants={itemVariants}>
            <StatCard 
              title="This Month's Spending" 
              value={summary?.currentMonth?.total?.toFixed(2) || '0.00'} 
              prefix="₹"
              trend={summary?.changePercent}
              icon={<MdAccountBalance className="w-6 h-6" />} 
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard 
              title="Today's Expenses" 
              value={summary?.today?.total?.toFixed(2) || '0.00'} 
              prefix="₹"
              icon={<MdDateRange className="w-6 h-6" />} 
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard 
              title="Transactions (Month)" 
              value={summary?.currentMonth?.count || 0} 
              icon={<MdReceipt className="w-6 h-6" />} 
            />
          </motion.div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div variants={itemVariants} className="card p-6">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Spending Trends</h3>
            <MonthlyBarChart data={trends} />
          </motion.div>
          
          <motion.div variants={itemVariants} className="card p-6">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Category Breakdown</h3>
            <CategoryPieChart data={categories} />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
