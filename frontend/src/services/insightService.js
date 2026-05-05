import api from './api';

export const insightService = {
  getAll: async (unreadOnly = false) => {
    const response = await api.get('/insights/', { params: { unread_only: unreadOnly } });
    return response.data;
  },
  
  generate: async () => {
    const response = await api.post('/insights/generate');
    return response.data;
  },
  
  markRead: async (id) => {
    const response = await api.put(`/insights/${id}/read`);
    return response.data;
  },
  
  getProactive: async () => {
    const response = await api.post('/insights/proactive');
    return response.data;
  },
};