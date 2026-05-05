import React from 'react';
import { CATEGORIES } from '../../utils/constants';

const TransactionFilters = ({ filters, setFilters }) => {
  const handleReset = () => {
    setFilters({
      category: '',
      startDate: '',
      endDate: ''
    });
  };

  return (
    <div className="bg-gray-50 p-4 rounded-lg mb-4">
      <h4 className="text-sm font-medium text-gray-700 mb-3">Filter Transactions</h4>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Category</label>
          <select
            className="w-full px-3 py-1.5 border rounded-lg text-sm"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">Start Date</label>
          <input
            type="date"
            className="w-full px-3 py-1.5 border rounded-lg text-sm"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">End Date</label>
          <input
            type="date"
            className="w-full px-3 py-1.5 border rounded-lg text-sm"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          />
        </div>

        <div className="flex items-end">
          <button
            onClick={handleReset}
            className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-100 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionFilters;