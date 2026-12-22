import React from 'react';
import { Navbar as BootstrapNavbar, Nav, Container } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ title, onLogout }) => {
  const { user } = useAuth();

  return (
    <BootstrapNavbar bg="dark" variant="dark" className="p-3">
      <Container fluid>
        <BootstrapNavbar.Brand className="fw-bold">
          {title}
        </BootstrapNavbar.Brand>
        
        <div className="d-flex align-items-center">
          <span className="text-white me-3">
            Welcome, {user?.name || user?.role}
          </span>
          <Nav>
            <Nav.Link href="/" className="text-white me-3">Home</Nav.Link>
            <Nav.Link onClick={onLogout} className="text-white">
              Logout
            </Nav.Link>
          </Nav>
        </div>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;