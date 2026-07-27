import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon, trend, prefix = '', suffix = '', gradient = 'from-primary-500 to-emerald-400' }) => {
  const isPositiveTrend = trend > 0;
  const isNegativeTrend = trend < 0;

  return (
    <motion.div whileHover={{ y: -2 }} className="card p-6 flex items-center justify-between group">
      <div>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
          {prefix}{value}{suffix}
        </h3>
        
        {trend !== undefined && (
          <div className="mt-2 flex items-center text-sm gap-2">
            <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-semibold ${
              isPositiveTrend ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                : isNegativeTrend ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
            }`}>
              {isPositiveTrend ? '↑' : isNegativeTrend ? '↓' : '→'} {Math.abs(trend)}%
            </span>
            <span className="text-slate-400 dark:text-slate-500 text-xs">vs last month</span>
          </div>
        )}
      </div>
      
      <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all duration-300`}>
        {icon}
      </div>
    </motion.div>
  );
};

export default StatCard;
