import React, { useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../common/Navbar';
import Sidebar from '../common/Sidebar';
import ManageStudents from './ManageStudents';
import '../../styles/AdminPortal.css';
import ManageLecturers from './ManageLecturers';
import ManageCourses from './ManageCourses';
import AssignLecturers from './AssignLecturers';
import AssignStudents from './AssignStudents';
import Listusers from './ListUsers';

const AdminPortal = () => {
  const { logout } = useAuth();
  const [activeSection, setActiveSection] = useState('students');

  const sidebarItems = [
    { label: 'Manage Students', href: '#students', icon: 'bi bi-people' },
    { label: 'Manage Lecturers', href: '#lecturers', icon: 'bi bi-person-badge' },
    { label: 'Manage Courses', href: '#courses', icon: 'bi bi-book' },
    { label: 'Assign Lecturers', href: '#assign-lecturers', icon: 'bi bi-person-plus' },
    { label: 'Assign Students', href: '#assign-students', icon: 'bi bi-person-check' },
    { label: 'List Users', href: '#list-users', icon: 'bi bi-list-ul' },
  ];

  const renderSection = () => {
    switch (activeSection) {
      case 'students':
        return <ManageStudents />;
      case 'lecturers':
        return <ManageLecturers/>;
      case 'courses':
        return <ManageCourses/>;
      case 'assign-lecturers':
        return <AssignLecturers/>;
      case 'assign-students':
        return <AssignStudents/>;
      case 'list-users':
        return <Listusers/>;
      default:
        return <ManageStudents />;
    }
  };

  return (
    <div className="admin-portal">
      <Navbar 
        title="Educore Admin Portal" 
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
              <h3 className="mb-4">Admin Dashboard</h3>
              {renderSection()}
            </main>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default AdminPortal;