const StatCard = ({ title, value, icon, trend, prefix = '', suffix = '' }) => {
  const isPositiveTrend = trend > 0;
  const isNegativeTrend = trend < 0;

  return (
    <div className="card p-6 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
          {prefix}{value}{suffix}
        </h3>
        
        {trend !== undefined && (
          <div className="mt-2 flex items-center text-sm">
            <span className={`font-medium ${
              isPositiveTrend ? 'text-red-500' : isNegativeTrend ? 'text-green-500' : 'text-slate-500'
            }`}>
              {isPositiveTrend ? '+' : ''}{trend}%
            </span>
            <span className="text-slate-500 dark:text-slate-400 ml-2 text-xs">vs last month</span>
          </div>
        )}
      </div>
      
      <div className={`p-4 rounded-xl ${
        title.toLowerCase().includes('balance') 
          ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
          : title.toLowerCase().includes('expense') || title.toLowerCase().includes('spent')
            ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
            : 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400'
      }`}>
        {icon}
      </div>
    </div>
  );
};

export default StatCard;
