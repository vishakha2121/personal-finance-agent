import api from './api';

export const agentService = {
  chat: async (message, userId) => {
    const response = await api.post('/agent/chat', { message, user_id: userId });
    return response.data;
  },
  
  getMemoryContext: async () => {
    const response = await api.get('/agent/memory/context');
    return response.data;
  },
  
  analyzeSpending: async (days = 30) => {
    const response = await api.post('/agent/analyze/spending', null, { params: { days } });
    return response.data;
  },
  
  suggestBudget: async () => {
    const response = await api.post('/agent/suggest/budget');
    return response.data;
  },
};