import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import AdminLogin from '../components/auth/AdminLogin';

const AdminLoginPage = () => {
  return (
    <Container fluid className="login-page" style={{ 
      background: 'url("/img2/pexels-katerina-holmes-5905443.jpg") no-repeat center center fixed',
      backgroundSize: 'cover',
      minHeight: '100vh'
    }}>
      <Row className="min-vh-100 justify-content-center align-items-center">
        <Col md={4}>
          <AdminLogin />
        </Col>
      </Row>
    </Container>
  );
};

export default AdminLoginPage;