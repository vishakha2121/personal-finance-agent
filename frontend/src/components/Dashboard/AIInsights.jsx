import React, { useState, useEffect } from 'react';
import { insightService } from '../../services/insightService';
import { FiBell, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

const AIInsights = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInsights();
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

  const getInsightIcon = (insight) => {
    if (insight.includes('exceeded') || insight.includes('alert')) {
      return <FiAlertCircle className="text-danger" />;
    }
    return <FiBell className="text-primary-600" />;
  };

  if (loading) {
    return <div className="text-center py-4">Loading insights...</div>;
  }

  return (
    <div className="space-y-3">
      {insights.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No new insights. Add more transactions for AI recommendations!
        </div>
      ) : (
        insights.map((insight, index) => (
          <div
            key={index}
            className="flex items-start gap-3 p-3 bg-gradient-to-r from-primary-50 to-blue-50 rounded-lg"
          >
            <div className="mt-0.5">{getInsightIcon(insight)}</div>
            <div>
              <p className="text-sm text-gray-800">{insight}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default AIInsights;