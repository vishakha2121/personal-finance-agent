import api from './api';

export const goalService = {
  getAll: async () => {
    const response = await api.get('/goals/');
    return response.data;
  },
  
  create: async (goal) => {
    const response = await api.post('/goals/', goal);
    return response.data;
  },
  
  update: async (id, goal) => {
    const response = await api.put(`/goals/${id}`, goal);
    return response.data;
  },
  
  delete: async (id) => {
    const response = await api.delete(`/goals/${id}`);
    return response.data;
  },
  
  getProgress: async () => {
    const response = await api.get('/goals/progress/summary');
    return response.data;
  },
};