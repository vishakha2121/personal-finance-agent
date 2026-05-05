import React from 'react';
import { formatCurrency } from '../../utils/formatters';

const GoalProgressBar = ({ goals }) => {
  if (!goals || goals.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No goals to display
      </div>
    );
  }

  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');
  
  const totalTarget = activeGoals.reduce((sum, g) => sum + g.target_amount, 0);
  const totalSaved = activeGoals.reduce((sum, g) => sum + g.current_amount, 0);
  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Overall Progress */}
      <div>
        <div className="flex justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Goal Progress</span>
          <span className="text-sm font-medium text-primary-600">{overallProgress.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-full h-3 transition-all duration-500"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-sm text-gray-600">
          <span>Saved: {formatCurrency(totalSaved)}</span>
          <span>Target: {formatCurrency(totalTarget)}</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-green-50 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-green-600">{activeGoals.length}</p>
          <p className="text-xs text-green-700">Active Goals</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-blue-600">{completedGoals.length}</p>
          <p className="text-xs text-blue-700">Completed Goals</p>
        </div>
      </div>

      {/* Quick Stats */}
      {activeGoals.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-sm text-gray-600 mb-2">💡 Quick Stats</p>
          <div className="space-y-1 text-xs text-gray-500">
            <p>• Average goal progress: {(activeGoals.reduce((sum, g) => sum + (g.current_amount / g.target_amount * 100), 0) / activeGoals.length).toFixed(0)}%</p>
            <p>• Total remaining to save: {formatCurrency(totalTarget - totalSaved)}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalProgressBar;