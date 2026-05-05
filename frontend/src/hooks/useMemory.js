import { useState } from 'react';
import api from '../services/api';
import { showSuccess, showError } from '../components/Common/Toast';

export const useMemory = () => {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadMemories = async () => {
    setLoading(true);
    try {
      const response = await api.get('/memory/');
      setMemories(response.data.memories || []);
    } catch (error) {
      console.error('Failed to load memories:', error);
      showError('Failed to load memories');
    } finally {
      setLoading(false);
    }
  };

  const addMemory = async (memory) => {
    try {
      const response = await api.post('/memory/', memory);
      setMemories(prev => [...prev, response.data]);
      showSuccess('Memory added successfully');
      return true;
    } catch (error) {
      console.error('Failed to add memory:', error);
      showError('Failed to add memory');
      return false;
    }
  };

  const deleteMemory = async (id) => {
    try {
      await api.delete(`/memory/${id}`);
      setMemories(prev => prev.filter(m => m.id !== id));
      showSuccess('Memory deleted');
      return true;
    } catch (error) {
      console.error('Failed to delete memory:', error);
      showError('Failed to delete memory');
      return false;
    }
  };

  const clearAllMemories = async () => {
    try {
      // Get all memories and delete each
      for (const memory of memories) {
        await api.delete(`/memory/${memory.id}`);
      }
      setMemories([]);
      showSuccess('All memories cleared');
      return true;
    } catch (error) {
      console.error('Failed to clear memories:', error);
      showError('Failed to clear memories');
      return false;
    }
  };

  const syncWithMem0 = async () => {
    try {
      await api.post('/memory/sync/mem0');
      showSuccess('Synced with Mem0');
      return true;
    } catch (error) {
      console.error('Failed to sync with Mem0:', error);
      showError('Failed to sync');
      return false;
    }
  };

  return {
    memories,
    loading,
    loadMemories,
    addMemory,
    deleteMemory,
    clearAllMemories,
    syncWithMem0
  };
};