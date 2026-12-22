import React, { useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../common/Navbar';
import Sidebar from '../common/Sidebar';
import MyCourses from './MyCourses';
import TaskManager from './TaskManager';
import '../../styles/LecturerPortal.css';

const LecturerPortal = () => {
  const { logout, user } = useAuth();
  const [activeSection, setActiveSection] = useState('courses');

  const sidebarItems = [
    { label: 'My Courses & Modules', href: '#courses', icon: 'bi bi-book' },
    { label: 'Manage Tasks', href: '#tasks', icon: 'bi bi-list-task' },
  ];

  const renderSection = () => {
    switch (activeSection) {
      case 'courses':
        return <MyCourses />;
      case 'tasks':
        return <TaskManager />;
      default:
        return <MyCourses />;
    }
  };

  return (
    <div className="lecturer-portal">
      <Navbar 
        title="Educore Lecturer Portal" 
        onLogout={logout}
      />
      
      <Container fluid>
        <Row>
          <Col md={3} className="px-0">
            <Sidebar 
              items={sidebarItems.map(item => ({
                ...item,
                onClick: () => setActiveSection(item.href.replace('#', ''))
              }))}
            />
          </Col>
          
          <Col md={9}>
            <main className="p-4">
              <h3 className="mb-4">Lecturer Dashboard</h3>
              <div className="mb-4">
                <p className="text-muted">
                  Welcome back, <strong>{user?.name}</strong>! Manage your courses and tasks here.
                </p>
              </div>
              {renderSection()}
            </main>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default LecturerPortal;