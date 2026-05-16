import { useState, useCallback } from 'react';
import { PieChart, Pie, Cell, Sector, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { getCategoryByName } from '../utils/categories.js';
import { formatCurrency, formatPercentage } from '../utils/formatters.js';
import { useTheme } from '../context/ThemeContext.jsx';

const renderActiveShape = (props) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, value, percent } = props;
  return (
    <g>
      <text x={cx} y={cy - 8} textAnchor="middle" fill={fill} className="text-sm font-bold">{payload.category}</text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="#94a3b8" className="text-xs">{formatCurrency(value)}</text>
      <text x={cx} y={cy + 28} textAnchor="middle" fill="#94a3b8" className="text-xs">{`${(percent * 100).toFixed(1)}%`}</text>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius + 6} startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} startAngle={startAngle} endAngle={endAngle} innerRadius={outerRadius + 10} outerRadius={outerRadius + 13} fill={fill} />
    </g>
  );
};

export default function PieChartWidget({ data = [] }) {
  const { isDark } = useTheme();
  const [activeIndex, setActiveIndex] = useState(-1);
  const onPieEnter = useCallback((_, index) => setActiveIndex(index), []);

  const chartData = data.map((item) => ({ ...item, fill: getCategoryByName(item.category).color }));
  const total = chartData.reduce((sum, item) => sum + item.total, 0);

  if (chartData.length === 0) {
    return (
      <motion.div className="biq-card p-8 flex flex-col items-center justify-center min-h-[300px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <span className="text-4xl mb-3">📊</span>
        <p className="text-dark-500 dark:text-dark-400 font-medium text-sm">No expenses recorded yet</p>
        <p className="text-dark-400 dark:text-dark-500 text-xs mt-1">Start adding expenses to see breakdown</p>
      </motion.div>
    );
  }

  return (
    <motion.div className="biq-card p-6" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-bold text-dark-800 dark:text-dark-100">Spending Breakdown</h3>
          <p className="text-dark-400 dark:text-dark-500 text-xs mt-0.5">
            Total: <span className="font-semibold text-dark-600 dark:text-dark-300">{formatCurrency(total)}</span>
          </p>
        </div>
      </div>

      <div className="w-full h-[260px] mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              activeIndex={activeIndex >= 0 ? activeIndex : undefined}
              activeShape={renderActiveShape}
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={68}
              outerRadius={100}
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

      {/* Legend */}
      <div className="border-t border-dark-100 dark:border-dark-700 pt-4">
        <div className="flex flex-wrap gap-2">
          {chartData.map((item) => {
            const cat = getCategoryByName(item.category);
            const percent = formatPercentage(item.total, total);
            return (
              <div
                key={item.category}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-50 dark:bg-dark-800/60 text-xs"
              >
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                <span className="font-medium text-dark-600 dark:text-dark-300">{item.category}</span>
                <span className="text-dark-400 dark:text-dark-500">{percent}</span>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
