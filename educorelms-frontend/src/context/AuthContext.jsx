import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userRole = localStorage.getItem('userRole');
    const userId = localStorage.getItem('userId');
    const userName = localStorage.getItem('userName');
    
    if (token && userRole) {
      setUser({ 
        token, 
        role: userRole,
        id: userId,
        name: userName
      });
    }
    setLoading(false);
  }, []);

  const login = async (email, password, role) => {
    try {
      const data = await authService.login(email, password);
      
      // Store user data based on role
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('userRole', role);
      
      if (data.studentId) {
        localStorage.setItem('userId', data.studentId);
      } else if (data.lecturerId) {
        localStorage.setItem('userId', data.lecturerId);
      }
      
      if (data.name) {
        localStorage.setItem('userName', data.name);
      }

      setUser({ 
        token: data.token, 
        role,
        id: data.studentId || data.lecturerId,
        name: data.name
      });
      
      toast.success(`Welcome back, ${data.name || 'User'}!`);
      return data;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    toast.info('Logged out successfully');
  };

  const value = {
    user,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};