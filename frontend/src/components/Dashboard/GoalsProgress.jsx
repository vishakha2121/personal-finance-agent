import React from 'react';
import { formatCurrency } from '../../utils/formatters';

const GoalsProgress = ({ goals }) => {
  if (!goals || goals.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No active goals. Create your first goal!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {goals.slice(0, 3).map((goal) => {
        const progress = (goal.current_amount / goal.target_amount) * 100;
        return (
          <div key={goal.id} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-gray-900">{goal.name}</span>
              <span className="text-gray-600">
                {formatCurrency(goal.current_amount)} / {formatCurrency(goal.target_amount)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-600 rounded-full h-2 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-gray-500">
              {progress.toFixed(0)}% complete
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default GoalsProgress;