import React, { useState } from 'react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { FiTrash2, FiTrendingUp, FiEdit2, FiCheckCircle, FiClock } from 'react-icons/fi';

const GoalList = ({ goals, loading, onUpdateProgress, onDelete, onEdit }) => {
  const [updatingId, setUpdatingId] = useState(null);
  const [progressValue, setProgressValue] = useState({});
  const [expandedId, setExpandedId] = useState(null);

  const handleUpdateProgress = async (goalId, currentAmount, targetAmount) => {
    if (currentAmount > targetAmount) {
      alert('Current amount cannot exceed target amount');
      return;
    }
    setUpdatingId(goalId);
    await onUpdateProgress(goalId, currentAmount);
    setUpdatingId(null);
    setProgressValue(prev => ({ ...prev, [goalId]: '' }));
  };

  const getPriorityBadge = (priority) => {
    const config = {
      1: { color: 'bg-gray-100 text-gray-800', label: 'Low' },
      2: { color: 'bg-blue-100 text-blue-800', label: 'Medium-Low' },
      3: { color: 'bg-green-100 text-green-800', label: 'Medium' },
      4: { color: 'bg-yellow-100 text-yellow-800', label: 'Medium-High' },
      5: { color: 'bg-red-100 text-red-800', label: 'High' }
    };
    return config[priority] || config[3];
  };

  const getStatusBadge = (status, deadline) => {
    if (status === 'completed') {
      return { color: 'bg-green-100 text-green-800', icon: <FiCheckCircle className="w-3 h-3" />, label: 'Completed' };
    }
    
    const daysRemaining = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysRemaining < 0) {
      return { color: 'bg-red-100 text-red-800', icon: <FiClock className="w-3 h-3" />, label: 'Overdue' };
    }
    if (daysRemaining < 30) {
      return { color: 'bg-orange-100 text-orange-800', icon: <FiClock className="w-3 h-3" />, label: 'Urgent' };
    }
    return { color: 'bg-blue-100 text-blue-800', icon: <FiClock className="w-3 h-3" />, label: 'In Progress' };
  };

  const calculateProjection = (goal) => {
    const daysRemaining = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysRemaining <= 0) return null;
    
    const amountNeeded = goal.target_amount - goal.current_amount;
    const dailyNeeded = amountNeeded / daysRemaining;
    const monthlyNeeded = dailyNeeded * 30;
    
    return { dailyNeeded, monthlyNeeded, daysRemaining, amountNeeded };
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="border rounded-lg p-4 animate-pulse">
            <div className="h-5 bg-gray-200 rounded w-1/3 mb-3"></div>
            <div className="h-2 bg-gray-200 rounded w-full mb-3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (goals.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🎯</div>
        <p className="text-gray-500 font-medium">No goals yet</p>
        <p className="text-sm text-gray-400 mt-1">Create your first financial goal to start saving!</p>
      </div>
    );
  }

  // Separate active and completed goals
  const activeGoals = goals.filter(g => g.status !== 'completed');
  const completedGoals = goals.filter(g => g.status === 'completed');

  return (
    <div className="space-y-6">
      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Active Goals ({activeGoals.length})
          </h3>
          <div className="space-y-4">
            {activeGoals.map((goal) => {
              const progress = (goal.current_amount / goal.target_amount) * 100;
              const status = getStatusBadge(goal.status, goal.deadline);
              const priority = getPriorityBadge(goal.priority);
              const projection = calculateProjection(goal);
              const isExpanded = expandedId === goal.id;
              
              return (
                <div key={goal.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-white">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <h3 className="font-semibold text-gray-900">{goal.name}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 ${priority.color}`}>
                          {priority.label} Priority
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 ${status.color}`}>
                          {status.icon}
                          {status.label}
                        </span>
                      </div>
                      <div className="flex gap-2 text-xs text-gray-500">
                        <span className="capitalize">📁 {goal.category}</span>
                        <span>📅 Due: {formatDate(goal.deadline)}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {onEdit && (
                        <button
                          onClick={() => onEdit(goal)}
                          className="text-gray-400 hover:text-blue-600 transition-colors"
                          title="Edit goal"
                        >
                          <FiEdit2 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => onDelete(goal.id)}
                        className="text-gray-400 hover:text-danger transition-colors"
                        title="Delete goal"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-medium text-primary-600">{progress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div
                        className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-full h-2.5 transition-all duration-500"
                        style={{ width: `${Math.min(100, progress)}%` }}
                      />
                    </div>
                  </div>

                  {/* Amount Info */}
                  <div className="flex justify-between text-sm mb-3">
                    <span className="text-gray-600">
                      Saved: <span className="font-medium text-green-600">{formatCurrency(goal.current_amount)}</span>
                    </span>
                    <span className="text-gray-600">
                      Target: <span className="font-medium">{formatCurrency(goal.target_amount)}</span>
                    </span>
                  </div>

                  {/* Projection Info */}
                  {projection && progress < 100 && (
                    <div className="bg-gray-50 rounded-lg p-2 mb-3">
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : goal.id)}
                        className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                      >
                        {isExpanded ? '▼' : '▶'} Need to save {formatCurrency(projection.monthlyNeeded)}/month
                      </button>
                      
                      {isExpanded && (
                        <div className="mt-2 text-xs text-gray-600 space-y-1">
                          <p>• Daily savings needed: {formatCurrency(projection.dailyNeeded)}</p>
                          <p>• Monthly savings needed: {formatCurrency(projection.monthlyNeeded)}</p>
                          <p>• Days remaining: {projection.daysRemaining} days</p>
                          <p>• Amount still needed: {formatCurrency(projection.amountNeeded)}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Update Progress */}
                  <div className="flex gap-2 mt-3 pt-3 border-t">
                    <input
                      type="number"
                      placeholder="Update saved amount"
                      className="flex-1 px-3 py-1.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      value={progressValue[goal.id] || ''}
                      onChange={(e) => setProgressValue({ ...progressValue, [goal.id]: parseFloat(e.target.value) || 0 })}
                    />
                    <button
                      onClick={() => handleUpdateProgress(
                        goal.id, 
                        progressValue[goal.id] || goal.current_amount,
                        goal.target_amount
                      )}
                      disabled={updatingId === goal.id}
                      className="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 transition-colors flex items-center gap-1 disabled:opacity-50"
                    >
                      <FiTrendingUp className="w-3 h-3" />
                      {updatingId === goal.id ? 'Updating...' : 'Update'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Completed Goals 🎉 ({completedGoals.length})
          </h3>
          <div className="space-y-3">
            {completedGoals.map((goal) => (
              <div key={goal.id} className="border rounded-lg p-4 bg-green-50 border-green-200">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <FiCheckCircle className="text-green-600" />
                      <h3 className="font-semibold text-gray-900">{goal.name}</h3>
                    </div>
                    <p className="text-sm text-gray-600">
                      Achieved {formatCurrency(goal.target_amount)} • Completed on {formatDate(goal.created_at)}
                    </p>
                  </div>
                  <button
                    onClick={() => onDelete(goal.id)}
                    className="text-gray-400 hover:text-danger transition-colors"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary Stats */}
      {activeGoals.length > 0 && (
        <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-lg p-3 mt-4">
          <p className="text-sm text-primary-800 font-medium mb-2">📊 Goal Summary</p>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-gray-600">Total Target</p>
              <p className="font-semibold">{formatCurrency(activeGoals.reduce((s, g) => s + g.target_amount, 0))}</p>
            </div>
            <div>
              <p className="text-gray-600">Total Saved</p>
              <p className="font-semibold text-green-600">{formatCurrency(activeGoals.reduce((s, g) => s + g.current_amount, 0))}</p>
            </div>
            <div>
              <p className="text-gray-600">Avg Progress</p>
              <p className="font-semibold">{(activeGoals.reduce((s, g) => s + (g.current_amount / g.target_amount * 100), 0) / activeGoals.length).toFixed(0)}%</p>
            </div>
            <div>
              <p className="text-gray-600">Remaining</p>
              <p className="font-semibold text-orange-600">{formatCurrency(activeGoals.reduce((s, g) => s + (g.target_amount - g.current_amount), 0))}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalList;