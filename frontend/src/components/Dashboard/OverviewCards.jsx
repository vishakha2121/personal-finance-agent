import React from 'react';
import { FiTrendingUp, FiTrendingDown, FiDollarSign, FiTarget } from 'react-icons/fi';
import { formatCurrency } from '../../utils/formatters';

const OverviewCards = ({ summary }) => {
  const cards = [
    {
      title: 'Total Income',
      value: summary?.total_income || 0,
      icon: FiTrendingUp,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      title: 'Total Expenses',
      value: summary?.total_expenses || 0,
      icon: FiTrendingDown,
      color: 'text-danger',
      bgColor: 'bg-danger/10',
    },
    {
      title: 'Net Savings',
      value: summary?.net_savings || 0,
      icon: FiDollarSign,
      color: 'text-primary-600',
      bgColor: 'bg-primary-100',
    },
    {
      title: 'Transactions',
      value: summary?.transaction_count || 0,
      icon: FiTarget,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <div key={index} className="card hover:scale-105 transition-transform duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(card.value)}
              </p>
            </div>
            <div className={`${card.bgColor} p-3 rounded-full`}>
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default OverviewCards;