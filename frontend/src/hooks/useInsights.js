import { useState } from 'react';
import { insightService } from '../services/insightService';
import { showSuccess, showError } from '../components/Common/Toast';

export const useInsights = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [proactive, setProactive] = useState([]);

  const loadInsights = async (unreadOnly = false) => {
    setLoading(true);
    try {
      const data = await insightService.getAll(unreadOnly);
      setInsights(data);
    } catch (error) {
      console.error('Failed to load insights:', error);
      showError('Failed to load insights');
    } finally {
      setLoading(false);
    }
  };

  const loadProactive = async () => {
    try {
      const data = await insightService.getProactive();
      setProactive(data.insights || []);
    } catch (error) {
      console.error('Failed to load proactive insights:', error);
    }
  };

  const generateInsights = async () => {
    try {
      await insightService.generate();
      showSuccess('New insights generated!');
      await loadInsights();
      await loadProactive();
      return true;
    } catch (error) {
      console.error('Failed to generate insights:', error);
      showError('Failed to generate insights');
      return false;
    }
  };

  const markAsRead = async (id) => {
    try {
      await insightService.markRead(id);
      setInsights(prev => prev.map(i => i.id === id ? { ...i, is_read: true } : i));
    } catch (error) {
      console.error('Failed to mark insight as read:', error);
    }
  };

  return {
    insights,
    loading,
    proactive,
    loadInsights,
    loadProactive,
    generateInsights,
    markAsRead
  };
};