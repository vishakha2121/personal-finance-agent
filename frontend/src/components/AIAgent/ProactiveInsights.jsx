import React, { useState, useEffect } from 'react';
import Card from '../Common/Card';
import { insightService } from '../../services/insightService';
import { agentService } from '../../services/agentService';
import { FiTrendingUp, FiAlertCircle, FiTarget, FiZap, FiBell } from 'react-icons/fi';

const ProactiveInsights = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [budgetSuggestions, setBudgetSuggestions] = useState([]);

  useEffect(() => {
    loadInsights();
    loadBudgetSuggestions();
  }, []);

  const loadInsights = async () => {
    try {
      const data = await insightService.getProactive();
      setInsights(data.insights || []);
    } catch (error) {
      console.error('Failed to load insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadBudgetSuggestions = async () => {
    try {
      const suggestions = await agentService.suggestBudget();
      setBudgetSuggestions(suggestions || []);
    } catch (error) {
      console.error('Failed to load budget suggestions:', error);
    }
  };

  const getInsightIcon = (type) => {
    switch(type) {
      case 'spending': return <FiAlertCircle className="text-danger" />;
      case 'goal': return <FiTarget className="text-success" />;
      case 'saving': return <FiTrendingUp className="text-primary-600" />;
      case 'proactive': return <FiBell className="text-warning" />;
      default: return <FiZap className="text-warning" />;
    }
  };

  if (loading) {
    return <Card title="Proactive Insights" icon="⚡">
      <div className="text-center py-8">Loading insights...</div>
    </Card>;
  }

  return (
    <Card title="Proactive Insights" icon="⚡">
      <div className="space-y-4">
        {insights.length === 0 && budgetSuggestions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No proactive insights yet. Keep tracking your finances!
          </div>
        ) : (
          <>
            {/* AI Insights */}
            {insights.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-700">AI Recommendations</h4>
                {insights.map((insight, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                    <div className="mt-0.5">{getInsightIcon('proactive')}</div>
                    <p className="text-sm text-gray-800">{insight}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Budget Suggestions */}
            {budgetSuggestions.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-700">Budget Adjustments</h4>
                {budgetSuggestions.map((suggestion, index) => (
                  <div key={index} className="p-3 bg-blue-50 rounded-lg">
                    {suggestion.category && (
                      <p className="text-xs text-blue-600 mb-1 capitalize">{suggestion.category}</p>
                    )}
                    <p className="text-sm text-gray-800">{suggestion.message}</p>
                    {suggestion.impact && (
                      <p className="text-xs text-green-600 mt-1">{suggestion.impact}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="text-xs text-gray-500 text-center pt-2">
              Insights are generated based on your spending patterns
            </div>
          </>
        )}
      </div>
    </Card>
  );
};

export default ProactiveInsights;