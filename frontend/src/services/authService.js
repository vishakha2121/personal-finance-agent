import api from './api';

export const authService = {
  login: async (username, password) => {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);
    
    const response = await api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    return response.data;
  },
  
  register: async (userData) => {
    // Match exactly what backend expects
    const payload = {
      email: userData.email,
      username: userData.username,
      password: userData.password,
      full_name: userData.full_name || userData.username
    };
    
    console.log('Sending registration payload:', payload);
    const response = await api.post('/auth/register', payload);
    return response.data;
  },
  
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};