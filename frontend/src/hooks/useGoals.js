import { useState } from 'react';
import { goalService } from '../services/goalService';
import { showSuccess, showError } from '../components/Common/Toast';

export const useGoals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(null);

  const loadGoals = async () => {
    setLoading(true);
    try {
      const data = await goalService.getAll();
      setGoals(data);
      const progressData = await goalService.getProgress();
      setProgress(progressData);
    } catch (error) {
      console.error('Failed to load goals:', error);
      showError('Failed to load goals');
    } finally {
      setLoading(false);
    }
  };

  const addGoal = async (goal) => {
    try {
      const newGoal = await goalService.create(goal);
      setGoals(prev => [...prev, newGoal]);
      showSuccess('Goal created successfully');
      await loadGoals(); // Refresh progress
      return true;
    } catch (error) {
      console.error('Failed to add goal:', error);
      showError(error.response?.data?.detail || 'Failed to create goal');
      return false;
    }
  };

  const updateGoal = async (id, updates) => {
    try {
      const updated = await goalService.update(id, updates);
      setGoals(prev => prev.map(g => g.id === id ? updated : g));
      showSuccess('Goal updated successfully');
      await loadGoals(); // Refresh progress
      return true;
    } catch (error) {
      console.error('Failed to update goal:', error);
      showError('Failed to update goal');
      return false;
    }
  };

  const deleteGoal = async (id) => {
    try {
      await goalService.delete(id);
      setGoals(prev => prev.filter(g => g.id !== id));
      showSuccess('Goal deleted successfully');
      await loadGoals(); // Refresh progress
      return true;
    } catch (error) {
      console.error('Failed to delete goal:', error);
      showError('Failed to delete goal');
      return false;
    }
  };

  return {
    goals,
    loading,
    progress,
    loadGoals,
    addGoal,
    updateGoal,
    deleteGoal
  };
};