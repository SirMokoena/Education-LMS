import api from './api';
import { toast } from 'react-toastify';

export const adminService = {
  getStudents: async () => {
    try {
      const response = await api.get('/Admin/Getstudents');
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch students');
      throw error;
    }
  },

  addStudent: async (studentData) => {
    try {
      const response = await api.post(`/Admin/Addstudent`, studentData);
      toast.success('Student added successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to add student');
      throw error;
    }
  },

  deleteStudent: async (studentId) => {
    try {
      await api.delete(`/Admin/students/${studentId}`);
      toast.success('Student deleted successfully');
    } catch (error) {
      toast.error('Failed to delete student');
      throw error;
    }
  },

  getLecturers: async () => {
    try {
      const response = await api.get('/Admin/lecturers');
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch lecturers');
      throw error;
    }
  },

    addLecturer: async (lecturerData) => {
    try {
      const response = await api.post('/Admin/lecturers', lecturerData);
      toast.success('Lecturer added successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to add lecturer');
      throw error;
    }
  },
  

  updateLecturer: async (lecturerId, lecturerData) => {
    try {
      const response = await api.put(`/Admin/lecturers/${lecturerId}`, lecturerData);
      toast.success('Lecturer updated successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to update lecturer');
      throw error;
    }
  },

  deleteLecturer: async (lecturerId) => {
    try {
      await api.delete(`/Admin/lecturers/${lecturerId}`);
      toast.success('Lecturer deleted successfully');
    } catch (error) {
      toast.error('Failed to delete lecturer');
      throw error;
    }
  }, 
  getCourses: async () => {
    try {
      const response = await api.get('/Admin/courses');
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch courses');
      throw error;
    }
  },

  updateCourse: async (courseId, courseData) => {
    try {
      const response = await api.put(`/Admin/courses/${courseId}`, courseData);
      toast.success('Course updated successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to update course');
      throw error;
    }
  },

  deleteCourse: async (courseId) => {
    try {
      await api.delete(`/Admin/courses/${courseId}`);
      toast.success('Course deleted successfully');
    } catch (error) {
      toast.error('Failed to delete course');
      throw error;
    }
  },

  // Modules
  addModule: async (courseId, moduleData) => {
    try {
      const response = await api.post(`/Admin/courses/${courseId}/modules`, moduleData);
      toast.success('Module added successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to add module');
      throw error;
    }
  },

  updateModule: async (moduleId, moduleData) => {
    try {
      const response = await api.put(`/Admin/modules/${moduleId}`, moduleData);
      toast.success('Module updated successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to update module');
      throw error;
    }
  },

  getLecturerAssignments: async () => {
    try {
      const response = await api.get('/Admin/courses/assignments');
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch lecturer assignments');
      throw error;
    }
  },

  assignLecturerToCourse: async (courseId, lecturerId) => {
    try {
      const response = await api.post(`/Admin/courses/${courseId}/assign-lecturer/${lecturerId}`);
      toast.success('Lecturer assigned successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to assign lecturer');
      throw error;
    }
  },

  deleteLecturerAssignment: async (courseId) => {
    try {
      await api.delete(`/Admin/courses/${courseId}/remove-lecturer`);
      toast.success('Assignment deleted successfully');
    } catch (error) {
      toast.error('Failed to delete assignment');
      throw error;
    }
  },

  getStudentAssignments: async () => {
    try {
      const response = await api.get('/Admin/courses/student-assignments');
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch student assignments');
      throw error;
    }
  },

  assignStudentToCourse: async (courseId, studentId) => {
    try {
      const response = await api.post(`/Admin/courses/${courseId}/assign-student/${studentId}`);
      toast.success('Student assigned successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to assign student');
      throw error;
    }
  },

  deleteStudentAssignment: async (courseId, studentId) => {
    try {
      await api.delete(`/Admin/courses/${courseId}/remove-student/${studentId}`);
      toast.success('Student assignment deleted successfully');
    } catch (error) {
      toast.error('Failed to delete student assignment');
      throw error;
    }
  }

};
  // Add other methods as needed
