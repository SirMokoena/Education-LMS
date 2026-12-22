import api from './api';
import { toast } from 'react-toastify';

export const studentService = {
  getTasks: async () => {
    try {
      const response = await api.get('/Student/Tasks');
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch tasks');
      throw error;
    }
  },

  updateTaskStatus: async (taskId, status) => {
    try {
      const response = await api.put(`/Student/Tasks/${taskId}/status`, { status });
      toast.success('Task status updated successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to update task status');
      throw error;
    }
  }
};