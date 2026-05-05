import React from 'react';

const SpendingChart = ({ data }) => {
  const categoryData = data?.category_breakdown || {};
  const categories = Object.entries(categoryData);
  const total = categories.reduce((sum, [_, value]) => sum + value, 0);

  if (categories.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No spending data available. Add some transactions to see charts!
      </div>
    );
  }

  // Colors for different categories
  const colors = [
    '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6',
    '#ec489a', '#14b8a6', '#f97316', '#06b6d4', '#84cc16'
  ];

  return (
    <div>
      {/* Simple Bar Chart */}
      <div className="space-y-3">
        {categories.slice(0, 6).map(([category, amount], index) => {
          const percentage = total > 0 ? (amount / total) * 100 : 0;
          return (
            <div key={category} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="capitalize text-gray-700">{category}</span>
                <span className="text-gray-600">
                  ₹{amount.toFixed(0)} ({percentage.toFixed(0)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="rounded-full h-2 transition-all duration-500"
                  style={{ 
                    width: `${percentage}%`,
                    backgroundColor: colors[index % colors.length]
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-4 pt-3 border-t">
        <div className="flex justify-between text-sm">
          <span className="font-medium text-gray-700">Total Expenses:</span>
          <span className="font-bold text-gray-900">₹{total.toFixed(2)}</span>
        </div>
      </div>

      {/* Simple donut chart using CSS circles */}
      {categories.length > 0 && (
        <div className="mt-4 flex justify-center">
          <div className="text-center">
            <div className="text-2xl mb-1">📊</div>
            <p className="text-xs text-gray-500">
              {categories.length} categories tracked
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpendingChart;