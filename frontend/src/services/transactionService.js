import api from './api';

export const transactionService = {
  getAll: async (params = {}) => {
    const response = await api.get('/transactions/', { params });
    return response.data;
  },
  
  create: async (transaction) => {
    const response = await api.post('/transactions/', transaction);
    return response.data;
  },
  
  delete: async (id) => {
    const response = await api.delete(`/transactions/${id}`);
    return response.data;
  },
  
  getSummary: async (days = 30) => {
    const response = await api.get('/transactions/summary', { params: { days } });
    return response.data;
  },
};