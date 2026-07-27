import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from '../context/ThemeContext';

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const MonthlyBarChart = ({ data }) => {
  const { darkMode } = useTheme();
  
  if (!data || data.length === 0) {
    return (
      <div className="h-72 flex items-center justify-center text-slate-500 dark:text-slate-400">
        <p className="text-sm">Not enough data to show trends</p>
      </div>
    );
  }

  const formattedData = data.map(item => ({
    name: `${monthNames[item.month - 1]}`,
    total: item.total
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-slate-800 p-3 shadow-lg rounded-xl border border-slate-200 dark:border-slate-700">
          <p className="font-medium text-slate-800 dark:text-white mb-1">{label}</p>
          <p className="text-primary-600 dark:text-primary-400 font-bold text-base">
            ₹{payload[0].value.toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-72 w-full min-h-[288px] min-w-[200px]">
      <ResponsiveContainer width="99%" height={288}>
        <BarChart
          data={formattedData}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid 
            strokeDasharray="3 3" 
            vertical={false} 
            stroke={darkMode ? '#334155' : '#e2e8f0'} 
          />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: darkMode ? '#94a3b8' : '#64748b', fontSize: 12 }} 
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: darkMode ? '#94a3b8' : '#64748b', fontSize: 12 }}
            tickFormatter={(value) => `₹${value}`}
          />
          <Tooltip cursor={{ fill: darkMode ? '#1e293b' : '#f8fafc' }} content={<CustomTooltip />} />
          <Bar 
            dataKey="total" 
            fill="url(#barGradient)" 
            radius={[6, 6, 0, 0]} 
            maxBarSize={45}
          />
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.9}/>
              <stop offset="100%" stopColor="#059669" stopOpacity={0.7}/>
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MonthlyBarChart;
