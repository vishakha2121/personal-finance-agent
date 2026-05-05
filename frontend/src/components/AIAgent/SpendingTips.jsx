import React, { useState, useEffect } from 'react';
import Card from '../Common/Card';
import { agentService } from '../../services/agentService';
import { FiCheckCircle, FiDollarSign, FiTrendingDown, FiCoffee } from 'react-icons/fi';

const SpendingTips = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSpendingAnalysis();
  }, []);

  const loadSpendingAnalysis = async () => {
    try {
      const data = await agentService.analyzeSpending(30);
      setAnalysis(data);
    } catch (error) {
      console.error('Failed to load spending analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTipIcon = (category) => {
    if (category === 'food' || category === 'dining') return <FiCoffee className="text-orange-500" />;
    if (category === 'shopping') return <FiDollarSign className="text-pink-500" />;
    return <FiTrendingDown className="text-blue-500" />;
  };

  const tips = [
    {
      id: 1,
      title: "50/30/20 Rule",
      description: "Allocate 50% to needs, 30% to wants, and 20% to savings.",
      icon: <FiCheckCircle className="text-success" />
    },
    {
      id: 2,
      title: "Cook at Home",
      description: "Home-cooked meals can save you 50-70% compared to eating out.",
      icon: <FiCoffee className="text-orange-500" />
    },
    {
      id: 3,
      title: "Review Subscriptions",
      description: "Cancel unused subscriptions to save ₹500-2000 monthly.",
      icon: <FiDollarSign className="text-primary-600" />
    },
    {
      id: 4,
      title: "Use the 24-Hour Rule",
      description: "Wait 24 hours before making non-essential purchases.",
      icon: <FiTrendingDown className="text-warning" />
    }
  ];

  if (loading) {
    return <Card title="Spending Tips" icon="💡">
      <div className="text-center py-8">Analyzing spending patterns...</div>
    </Card>;
  }

  const topCategory = analysis?.top_categories?.[0];
  const unusualSpending = analysis?.unusual_spending_days?.length > 0;

  return (
    <Card title="Smart Spending Tips" icon="💡">
      <div className="space-y-4">
        {/* Personalized Tip Based on Analysis */}
        {topCategory && (
          <div className="bg-gradient-to-r from-primary-100 to-blue-100 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              {getTipIcon(topCategory[0])}
              <h4 className="font-semibold text-gray-900">Personalized Insight</h4>
            </div>
            <p className="text-sm text-gray-800">
              Your highest spending is on <strong>{topCategory[0]}</strong> (₹{topCategory[1].toFixed(0)}). 
              Reducing it by 20% could save you ₹{(topCategory[1] * 0.2).toFixed(0)} this month.
            </p>
          </div>
        )}

        {unusualSpending && (
          <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-500">
            <p className="text-sm text-yellow-800">
              ⚠️ We noticed unusual spending on some days. Review your transactions to identify unnecessary expenses.
            </p>
          </div>
        )}

        {/* General Tips */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-700">Financial Wisdom</h4>
          {tips.map((tip) => (
            <div key={tip.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
              <div className="mt-0.5">{tip.icon}</div>
              <div>
                <p className="font-medium text-sm text-gray-900">{tip.title}</p>
                <p className="text-xs text-gray-600">{tip.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Savings Calculator Suggestion */}
        {analysis?.average_daily_spending && (
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-800">
              💰 If you save just ₹100 per day, you'll have ₹36,500 in one year!
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default SpendingTips;