import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { getCategoryConfig } from '../utils/categories';

const CategoryPieChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-72 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
        <p className="text-sm">No data available for this month</p>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const cfg = getCategoryConfig(payload[0].name);
      return (
        <div className="bg-white dark:bg-slate-800 p-3 shadow-lg rounded-xl border border-slate-200 dark:border-slate-700">
          <p className="font-medium text-slate-800 dark:text-white flex items-center gap-1.5">
            <span>{cfg.emoji}</span> <span>{payload[0].name}</span>
          </p>
          <p className="text-primary-600 dark:text-primary-400 font-bold mt-1 text-base">
            ₹{payload[0].value.toFixed(2)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {payload[0].payload.count} transaction{payload[0].payload.count > 1 ? 's' : ''}
          </p>
        </div>
      );
    }
    return null;
  };

  const renderLegend = (props) => {
    const { payload } = props;
    return (
      <ul className="flex flex-col gap-1.5 text-xs max-h-56 overflow-y-auto pl-2">
        {payload.map((entry, index) => {
          const cfg = getCategoryConfig(entry.value);
          return (
            <li key={`legend-${index}`} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }}></span>
              <span className="truncate">{cfg.emoji} {entry.value}</span>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="h-72 w-full min-h-[288px] min-w-[200px]">
      <ResponsiveContainer width="99%" height={288}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={3}
            dataKey="total"
            nameKey="category"
          >
            {data.map((entry, index) => {
              const cfg = getCategoryConfig(entry.category);
              return <Cell key={`cell-${index}`} fill={cfg.color} stroke="transparent" />;
            })}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            layout="vertical" 
            verticalAlign="middle" 
            align="right"
            content={renderLegend}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CategoryPieChart;
