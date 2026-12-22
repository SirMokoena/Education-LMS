import React, { useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../common/Navbar';
import Sidebar from '../common/Sidebar';
import MyTasks from './MyTasks';

import '../../styles/StudentPortal.css';

const StudentPortal = () => {
  const { logout, user } = useAuth();
  const [activeSection, setActiveSection] = useState('tasks');

  const sidebarItems = [
    { label: 'My Tasks', href: '#tasks', icon: 'bi bi-list-task' },
    { label: 'My Courses', href: '#courses', icon: 'bi bi-book' },
  ];

  const renderSection = () => {
    switch (activeSection) {
      case 'tasks':
        return <MyTasks />;
      default:
        return <MyTasks />;
    }
  };

  return (
    <div className="student-portal">
      <Navbar 
        title="Educore Student Portal" 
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
              <h3 className="mb-4">Student Dashboard</h3>
              <div className="mb-4">
                <p className="text-muted">
                  Welcome, <strong>{user?.name}</strong>! Manage your tasks and view your courses here.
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

export default StudentPortal;