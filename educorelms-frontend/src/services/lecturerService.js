import api from './api';
import { toast } from 'react-toastify';

export const lecturerService = {
  getMyCourses: async () => {
    try {
      const response = await api.get('/Lecturer/my-course');
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch courses');
      throw error;
    }
  },

  getModuleTasks: async (moduleId) => {
    try {
      const response = await api.get(`/Lecturer/modules/${moduleId}/tasks`);
      return response.data;
    } catch (error) {
      console.warn(`Failed to fetch tasks for module ${moduleId}`);
      return [];
    }
  },

  createTask: async (moduleId, taskData) => {
    try {
      const response = await api.post(`/Lecturer/modules/${moduleId}/tasks`, taskData);
      toast.success('Task created successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to create task');
      throw error;
    }
  },

  updateTask: async (taskId, taskData) => {
    try {
      const response = await api.put(`/Lecturer/tasks/${taskId}`, taskData);
      toast.success('Task updated successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to update task');
      throw error;
    }
  },

  deleteTask: async (taskId) => {
    try {
      await api.delete(`/Lecturer/tasks/${taskId}`);
      toast.success('Task deleted successfully');
    } catch (error) {
      toast.error('Failed to delete task');
      throw error;
    }
  }
};