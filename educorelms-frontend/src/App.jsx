import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Home from './pages/Home';
import AdminLoginPage from './pages/AdminLoginPage';
import LecturerLoginPage from './pages/LecturerLoginPage';
import StudentLoginPage from './pages/StudentLoginPage';
import AdminPortal from './components/admin/AdminPortal';
import LecturerPortal from './components/lecturer/LecturerPortal';
import StudentPortal from './components/student/StudentPortal';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin-login" element={<AdminLoginPage />} />
            <Route path="/lecturer-login" element={<LecturerLoginPage />} />
            <Route path="/student-login" element={<StudentLoginPage />} />
            <Route 
              path="/admin-portal" 
              element={
                <ProtectedRoute role="admin">
                  <AdminPortal />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/lecturer-portal" 
              element={
                <ProtectedRoute role="lecturer">
                  <LecturerPortal />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/student-portal" 
              element={
                <ProtectedRoute role="student">
                  <StudentPortal />
                </ProtectedRoute>
              } 
            />
          </Routes>
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;