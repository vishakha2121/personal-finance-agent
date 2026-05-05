import React, { useState, useEffect } from 'react';
import { agentService } from '../../services/agentService';
import { FiTrendingUp, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';

const GoalRecommendations = ({ goals }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecommendations();
  }, [goals]);

  const loadRecommendations = async () => {
    try {
      // Get budget suggestions which include goal-related insights
      const suggestions = await agentService.suggestBudget();
      setRecommendations(suggestions || []);
    } catch (error) {
      console.error('Failed to load recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRecommendationIcon = (type) => {
    if (type === 'goal') return <FiTrendingUp className="text-primary-600" />;
    if (type === 'alert') return <FiAlertCircle className="text-warning" />;
    return <FiCheckCircle className="text-success" />;
  };

  // Generate goal-specific recommendations
  const getGoalSpecificTips = () => {
    const tips = [];
    const activeGoals = goals.filter(g => g.status === 'active');
    
    activeGoals.forEach(goal => {
      const progress = (goal.current_amount / goal.target_amount) * 100;
      const daysRemaining = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
      const amountNeeded = goal.target_amount - goal.current_amount;
      const dailyNeeded = daysRemaining > 0 ? amountNeeded / daysRemaining : 0;
      
      if (progress < 30 && daysRemaining < 60) {
        tips.push({
          type: 'alert',
          message: `⚠️ Goal "${goal.name}" needs attention! You need to save ${dailyNeeded.toFixed(0)} per day to reach your target.`
        });
      } else if (progress > 70) {
        tips.push({
          type: 'success',
          message: `🎉 Great progress on "${goal.name}"! You're ${progress.toFixed(0)}% there. Keep going!`
        });
      } else {
        tips.push({
          type: 'info',
          message: `💡 For "${goal.name}", try saving ${dailyNeeded.toFixed(0)} daily to stay on track.`
        });
      }
    });
    
    return tips;
  };

  if (loading) {
    return <div className="text-center py-4">Analyzing goals...</div>;
  }

  const goalTips = getGoalSpecificTips();

  return (
    <div className="space-y-3">
      {goalTips.length === 0 && recommendations.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          Create goals to get personalized recommendations!
        </div>
      ) : (
        <>
          {/* Goal-specific tips */}
          {goalTips.map((tip, index) => (
            <div key={`tip-${index}`} className={`p-3 rounded-lg ${
              tip.type === 'alert' ? 'bg-red-50' : tip.type === 'success' ? 'bg-green-50' : 'bg-blue-50'
            }`}>
              <div className="flex items-start gap-2">
                {getRecommendationIcon(tip.type)}
                <p className="text-sm">{tip.message}</p>
              </div>
            </div>
          ))}
          
          {/* Budget suggestions that relate to goals */}
          {recommendations.filter(r => r.category === 'overall').map((rec, index) => (
            <div key={`rec-${index}`} className="bg-purple-50 p-3 rounded-lg">
              <p className="text-sm text-purple-800">{rec.message}</p>
              {rec.impact && (
                <p className="text-xs text-purple-600 mt-1">{rec.impact}</p>
              )}
            </div>
          ))}
          
          <div className="text-xs text-gray-500 text-center pt-2">
            Tips are based on your goal progress and spending patterns
          </div>
        </>
      )}
    </div>
  );
};

export default GoalRecommendations;