import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  MdAutoAwesome, MdExpandMore, MdExpandLess, MdCheckCircle, 
  MdWarning, MdInfoOutline, MdArrowForward, MdTrendingDown, MdTrendingUp 
} from 'react-icons/md';
import { useCurrency } from '../context/CurrencyContext';

const FinancialHealthCard = ({ summary, categories = [], budgets = [] }) => {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const { formatAmount } = useCurrency();

  // Extract live metrics
  const currentTotal = summary?.currentMonth?.total || 0;
  const lastMonthTotal = summary?.lastMonth?.total || 0;
  const todayTotal = summary?.today?.total || 0;
  const count = summary?.currentMonth?.count || 0;
  const changePercent = summary?.changePercent || 0;
  const totalBudget = budgets.reduce((acc, b) => acc + (b.limit || 0), 0);
  
  // Real dates & month progress
  const now = new Date();
  const currentDay = now.getDate();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const monthElapsedRatio = currentDay / daysInMonth; // e.g. 0.87 on day 27 of 31

  // 1. Budget Adherence Factor (max 40 pts)
  let budgetScore = 30;
  let budgetNote = 'No budget set yet; baseline tracking applied.';
  if (totalBudget > 0) {
    const ratio = currentTotal / totalBudget;
    if (ratio <= 0.50) {
      budgetScore = 40;
      budgetNote = `Well under budget (${Math.round(ratio * 100)}% used).`;
    } else if (ratio <= 0.80) {
      budgetScore = 35;
      budgetNote = `On track (${Math.round(ratio * 100)}% used).`;
    } else if (ratio <= 1.0) {
      budgetScore = 25;
      budgetNote = `Approaching budget limit (${Math.round(ratio * 100)}% used).`;
    } else {
      budgetScore = 10;
      budgetNote = `Over budget limit by ${Math.round((ratio - 1) * 100)}%.`;
    }
  } else if (lastMonthTotal > 0) {
    if (currentTotal < lastMonthTotal) {
      budgetScore = 38;
      budgetNote = 'Spending is lower than last month.';
    } else if (currentTotal < lastMonthTotal * 1.15) {
      budgetScore = 32;
      budgetNote = 'Spending is comparable to last month.';
    } else {
      budgetScore = 22;
      budgetNote = 'Spending has increased compared to last month.';
    }
  } else if (currentTotal === 0) {
    budgetScore = 40;
    budgetNote = 'Zero spending recorded so far this month.';
  }

  // 2. Daily Velocity & Burn Rate Factor (max 30 pts)
  let velocityScore = 25;
  let velocityNote = 'Spending pacing is balanced.';
  const spendingRatio = totalBudget > 0 
    ? currentTotal / totalBudget 
    : lastMonthTotal > 0 ? currentTotal / lastMonthTotal : 0.5;

  if (spendingRatio <= monthElapsedRatio) {
    velocityScore = 30;
    velocityNote = `Pacing slower than month elapsed (${Math.round(monthElapsedRatio * 100)}% of month passed).`;
  } else if (spendingRatio <= monthElapsedRatio + 0.15) {
    velocityScore = 22;
    velocityNote = `Pacing slightly ahead of month elapsed.`;
  } else {
    velocityScore = 15;
    velocityNote = `High burn rate velocity early in the month.`;
  }

  // 3. Category Diversification Factor (max 20 pts)
  const topCategory = categories.length > 0 ? categories[0] : null;
  const topPct = currentTotal > 0 && topCategory ? (topCategory.total / currentTotal) : 0;
  let categoryScore = 20;
  let categoryNote = 'Expenses are well distributed.';
  if (topPct > 0.70 && currentTotal > 500) {
    categoryScore = 12;
    categoryNote = `High concentration: ${topCategory.category} represents ${Math.round(topPct * 100)}% of total.`;
  } else if (topCategory) {
    categoryNote = `Top category: ${topCategory.category} (${Math.round(topPct * 100)}%).`;
  }

  // 4. Tracking Consistency Factor (max 10 pts)
  const trackingScore = count > 0 ? 10 : 5;
  const trackingNote = count > 0 ? `${count} transaction${count > 1 ? 's' : ''} logged this month.` : 'No transactions recorded.';

  // Final Algorithm Score (0-100)
  const score = Math.max(10, Math.min(100, budgetScore + velocityScore + categoryScore + trackingScore));

  // Determine styling and badge
  let statusText = 'Excellent';
  let statusColor = 'text-emerald-500';
  let badgeBg = 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';

  if (score < 50) {
    statusText = 'Critical';
    statusColor = 'text-red-500';
    badgeBg = 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800';
  } else if (score < 75) {
    statusText = 'Caution';
    statusColor = 'text-amber-500';
    badgeBg = 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800';
  } else if (score < 88) {
    statusText = 'Good';
    statusColor = 'text-blue-500';
    badgeBg = 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800';
  }

  const dailyAvg = currentDay > 0 ? currentTotal / currentDay : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="card p-6 relative overflow-hidden bg-gradient-to-br from-white via-white to-primary-50/30 dark:from-dark-card dark:via-dark-card dark:to-primary-950/20 border-primary-200/40 dark:border-primary-800/30 shadow-md"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Left Side: Score & Gauge */}
        <div className="flex items-center gap-5">
          <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 36 36">
              <path
                className="text-slate-200 dark:text-slate-700"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={statusColor}
                strokeDasharray={`${score}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-xl font-extrabold text-slate-800 dark:text-white">{score}</span>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Score</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Financial Health Score</h3>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${badgeBg} flex items-center gap-1`}>
                <MdAutoAwesome className="w-3.5 h-3.5" />
                <span>{statusText}</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              Real-time algorithmic score based on budget adherence, burn rate, and category risk.
            </p>
            
            {/* Toggle Score Calculation Modal/Dropdown */}
            <button
              type="button"
              onClick={() => setShowBreakdown(!showBreakdown)}
              className="mt-2 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
            >
              <span>{showBreakdown ? 'Hide score calculation' : 'View score calculation'}</span>
              {showBreakdown ? <MdExpandLess className="w-4 h-4" /> : <MdExpandMore className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Right Side: Live Algorithmic Insights & Burn Rate */}
        <div className="flex-1 md:border-l md:border-slate-200 dark:md:border-slate-700/60 md:pl-6 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <div>
              <span className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider block">
                Today's Spending
              </span>
              <span className="text-[11px] text-slate-400">
                Daily Avg: {formatAmount(dailyAvg)}/day
              </span>
            </div>
            <span className="text-lg font-bold text-slate-800 dark:text-white">
              {formatAmount(todayTotal)}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-primary-50/80 dark:bg-primary-900/20 border border-primary-200/60 dark:border-primary-800/40 flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2.5">
              <MdAutoAwesome className="w-4 h-4 text-primary-600 dark:text-primary-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {totalBudget > 0 ? (
                  <>
                    You have spent <span className="font-bold text-primary-600 dark:text-primary-400">{Math.round((currentTotal / totalBudget) * 100)}%</span> of your total monthly budget ({formatAmount(currentTotal)} / {formatAmount(totalBudget)}).
                  </>
                ) : topCategory ? (
                  <>
                    Your top category is <span className="font-semibold text-primary-600 dark:text-primary-400">{topCategory.category}</span> ({formatAmount(topCategory.total)}).
                    {changePercent !== 0 && (
                      <span> Spending is <span className="font-bold">{Math.abs(changePercent)}% {changePercent > 0 ? 'up' : 'down'}</span> vs last month.</span>
                    )}
                  </>
                ) : (
                  <>
                    Your records are up to date! Start logging expenses to unlock live algorithmic forecasts.
                  </>
                )}
              </p>
            </div>

            {totalBudget === 0 && (
              <Link
                to="/budgets"
                className="flex-shrink-0 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors flex items-center gap-1 shadow-sm"
              >
                <span>Set Budget</span>
                <MdArrowForward className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Score Breakdown Section */}
      <AnimatePresence>
        {showBreakdown && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-700/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Budget Adherence</span>
                  <span className="text-xs font-extrabold text-primary-600 dark:text-primary-400">{budgetScore}/40</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{budgetNote}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Pacing Velocity</span>
                  <span className="text-xs font-extrabold text-primary-600 dark:text-primary-400">{velocityScore}/30</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{velocityNote}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Category Risk</span>
                  <span className="text-xs font-extrabold text-primary-600 dark:text-primary-400">{categoryScore}/20</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{categoryNote}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Tracking Habit</span>
                  <span className="text-xs font-extrabold text-primary-600 dark:text-primary-400">{trackingScore}/10</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{trackingNote}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default FinancialHealthCard;
