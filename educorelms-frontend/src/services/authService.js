import api from './api';
import { toast } from 'react-toastify';

export const authService = {
  login: async (email, password) => {
    try {
      const response = await api.post('/Auth/login', {
        email,
        password
      });

      if (!response.data.token) {
        throw new Error('No token received from server');
      }

      return response.data;
    } catch (error) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Login failed. Please check your credentials.');
    }
  },

  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
  }
};