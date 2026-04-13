import { useState, useCallback } from 'react';
import { PieChart, Pie, Cell, Sector, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { getCategoryByName } from '../utils/categories.js';
import { formatCurrency, formatPercentage } from '../utils/formatters.js';
import { useTheme } from '../context/ThemeContext.jsx';

const renderActiveShape = (props) => {
  const {
    cx, cy, innerRadius, outerRadius, startAngle, endAngle,
    fill, payload, value, percent,
  } = props;

  return (
    <g>
      <text x={cx} y={cy - 8} dy={0} textAnchor="middle" fill={fill} className="text-sm font-bold">
        {payload.category}
      </text>
      <text x={cx} y={cy + 12} dy={0} textAnchor="middle" fill="#94a3b8" className="text-xs">
        {formatCurrency(value)}
      </text>
      <text x={cx} y={cy + 28} dy={0} textAnchor="middle" fill="#94a3b8" className="text-xs">
        {`${(percent * 100).toFixed(1)}%`}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 8}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 12}
        outerRadius={outerRadius + 16}
        fill={fill}
      />
    </g>
  );
};

export default function PieChartWidget({ data = [] }) {
  const { isDark } = useTheme();
  const [activeIndex, setActiveIndex] = useState(-1);

  const onPieEnter = useCallback((_, index) => {
    setActiveIndex(index);
  }, []);

  const chartData = data.map((item) => ({
    ...item,
    fill: getCategoryByName(item.category).color,
  }));

  const total = chartData.reduce((sum, item) => sum + item.total, 0);

  if (chartData.length === 0) {
    return (
      <motion.div
        className="card p-8 flex flex-col items-center justify-center min-h-[350px] border border-primary-500/20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="text-5xl mb-4">📊</div>
        <p className="text-dark-600 dark:text-dark-300 text-center font-medium">
          No expenses recorded yet
        </p>
        <p className="text-dark-400 dark:text-dark-500 text-sm mt-2">
          Start adding expenses to see your spending breakdown
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="card p-8 border border-primary-500/20"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="mb-6">
        <h3 className="text-xl font-bold text-dark-800 dark:text-dark-100">
          Spending Breakdown
        </h3>
        <p className="text-dark-500 dark:text-dark-400 text-sm mt-1">
          Total: <span className="font-bold text-dark-700 dark:text-dark-200">{formatCurrency(total)}</span>
        </p>
      </div>

      <div className="w-full h-[300px] mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              activeIndex={activeIndex >= 0 ? activeIndex : undefined}
              activeShape={renderActiveShape}
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={72}
              outerRadius={110}
              dataKey="total"
              onMouseEnter={onPieEnter}
              onMouseLeave={() => setActiveIndex(-1)}
              paddingAngle={2}
              cornerRadius={4}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} stroke="none" />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Enhanced Legend */}
      <div className="space-y-2 border-t border-dark-200 dark:border-dark-700 pt-4">
        <p className="text-xs font-semibold text-dark-500 dark:text-dark-400 uppercase tracking-wider mb-3">Categories</p>
        <div className="grid grid-cols-2 gap-3">
          {chartData.map((item) => {
            const cat = getCategoryByName(item.category);
            const Icon = cat.icon;
            const percent = formatPercentage(item.total, total);
            return (
              <motion.div
                key={item.category}
                className="flex items-center gap-3 p-3 rounded-lg bg-dark-50/50 dark:bg-dark-900/50 border border-dark-150 dark:border-dark-700/50 hover:border-primary-500/30 transition-all cursor-default group"
                whileHover={{ scale: 1.02 }}
              >
                <div
                  className="w-4 h-4 rounded-full shrink-0 shadow-md"
                  style={{ backgroundColor: cat.color }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-dark-700 dark:text-dark-200 truncate">
                    {item.category}
                  </p>
                  <p className="text-xs text-dark-500 dark:text-dark-400 mt-0.5">
                    {formatCurrency(item.total)}
                  </p>
                </div>
                <span className="text-xs font-bold text-primary-600 dark:text-primary-400 whitespace-nowrap ml-auto">
                  {percent}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
