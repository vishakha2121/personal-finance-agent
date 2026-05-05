import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import Card from '../components/Common/Card';
import Button from '../components/Common/Button';
import ProactiveInsights from '../components/AIAgent/ProactiveInsights';
import SpendingTips from '../components/AIAgent/SpendingTips';
import { insightService } from '../services/insightService';
import { useInsights } from '../hooks/useInsights';
import { FiRefreshCw, FiBell, FiCheckCircle } from 'react-icons/fi';

const InsightsPage = () => {
  const { insights, loading, loadInsights, markAsRead, generateInsights } = useInsights();
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadInsights();
  }, []);

  const handleGenerateInsights = async () => {
    setGenerating(true);
    await generateInsights();
    await loadInsights();
    setGenerating(false);
  };

  const getPriorityColor = (priority) => {
    if (priority >= 3) return 'bg-red-100 border-red-500 text-red-800';
    if (priority >= 2) return 'bg-yellow-100 border-yellow-500 text-yellow-800';
    return 'bg-blue-100 border-blue-500 text-blue-800';
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'spending_alert': return '⚠️';
      case 'goal_recommendation': return '🎯';
      case 'saving_tip': return '💡';
      default: return '📊';
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">AI Insights</h1>
            <p className="text-gray-600">Personalized financial recommendations</p>
          </div>
          <Button onClick={handleGenerateInsights} loading={generating}>
            <FiRefreshCw className="w-4 h-4" />
            Generate New Insights
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Recent Insights" icon="🔔">
            {loading ? (
              <div className="text-center py-8">Loading insights...</div>
            ) : insights.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No insights yet. Click "Generate New Insights" to get AI recommendations.
              </div>
            ) : (
              <div className="space-y-3">
                {insights.map((insight) => (
                  <div
                    key={insight.id}
                    className={`p-4 rounded-lg border-l-4 transition-all ${getPriorityColor(insight.priority)} ${insight.is_read ? 'opacity-60' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">{getTypeIcon(insight.type)}</div>
                      <div className="flex-1">
                        <p className="text-sm mb-2">{insight.message}</p>
                        <div className="flex justify-between items-center text-xs">
                          <span className="capitalize">
                            {insight.type?.replace('_', ' ')}
                          </span>
                          <span>
                            {new Date(insight.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      {!insight.is_read && (
                        <button
                          onClick={() => markAsRead(insight.id)}
                          className="text-gray-500 hover:text-green-600"
                          title="Mark as read"
                        >
                          <FiCheckCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <ProactiveInsights />
        </div>

        <SpendingTips />
      </div>
    </Layout>
  );
};

export default InsightsPage;