import React from 'react';

const CategoryPieChart = ({ transactions }) => {
  // Filter only expenses
  const expenses = transactions.filter(t => t.transaction_type === 'expense');
  
  // Group by category
  const categoryData = {};
  expenses.forEach(expense => {
    if (categoryData[expense.category]) {
      categoryData[expense.category] += expense.amount;
    } else {
      categoryData[expense.category] = expense.amount;
    }
  });
  
  const data = Object.entries(categoryData).map(([name, value]) => ({
    name,
    value
  }));
  
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  // Colors for categories
  const colors = {
    food: '#ef4444',
    groceries: '#10b981',
    transport: '#3b82f6',
    entertainment: '#8b5cf6',
    shopping: '#f59e0b',
    bills: '#6b7280',
    health: '#ec489a',
    education: '#14b8a6',
    rent: '#6366f1',
    salary: '#22c55e',
    investment: '#a855f7',
    other: '#9ca3af'
  };

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No expense data to display
      </div>
    );
  }

  return (
    <div>
      {/* Legend and simple bars */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {data.map((item) => {
          const percentage = total > 0 ? (item.value / total) * 100 : 0;
          const categoryColor = colors[item.name.toLowerCase()] || '#9ca3af';
          
          return (
            <div key={item.name} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: categoryColor }}
              />
              <div className="flex-1">
                <div className="flex justify-between text-xs">
                  <span className="capitalize text-gray-700">{item.name}</span>
                  <span className="text-gray-600">
                    ₹{item.value.toFixed(0)} ({percentage.toFixed(0)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                  <div
                    className="rounded-full h-1.5 transition-all duration-500"
                    style={{ 
                      width: `${percentage}%`,
                      backgroundColor: categoryColor
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Total */}
      <div className="mt-4 pt-3 border-t">
        <div className="flex justify-between text-sm">
          <span className="font-medium text-gray-700">Total Expenses:</span>
          <span className="font-bold text-gray-900">₹{total.toFixed(2)}</span>
        </div>
      </div>

      {/* Visual representation */}
      <div className="mt-4 flex justify-center">
        <div className="text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center mx-auto">
            <div className="text-center">
              <div className="text-white font-bold text-xl">
                {data.length}
              </div>
              <div className="text-white text-xs">Categories</div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {expenses.length} transactions
          </p>
        </div>
      </div>
    </div>
  );
};

export default CategoryPieChart;