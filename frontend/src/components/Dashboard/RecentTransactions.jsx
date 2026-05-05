import React from 'react';
import { formatCurrency, formatDate, getCategoryIcon } from '../../utils/formatters';

const RecentTransactions = ({ transactions }) => {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No recent transactions
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.slice(0, 5).map((transaction) => (
        <div
          key={transaction.id}
          className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="text-2xl">{getCategoryIcon(transaction.category)}</div>
            <div>
              <p className="font-medium text-gray-900">{transaction.description || transaction.category}</p>
              <p className="text-sm text-gray-500">{formatDate(transaction.date)}</p>
            </div>
          </div>
          <div className="text-right">
            <p className={`font-semibold ${
              transaction.transaction_type === 'income' ? 'text-success' : 'text-danger'
            }`}>
              {transaction.transaction_type === 'income' ? '+' : '-'}
              {formatCurrency(transaction.amount)}
            </p>
            <p className="text-xs text-gray-500 capitalize">{transaction.category}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RecentTransactions;