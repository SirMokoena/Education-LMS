import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-page" style={{ 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      paddingTop: '50px'
    }}>
      <Container>
        <Row className="justify-content-center">
          <Col md={8} className="text-center text-white mb-5">
            <h1 className="display-4 fw-bold mb-4">Welcome to Educore</h1>
            <p className="lead">Choose your login portal</p>
          </Col>
        </Row>
        
        <Row className="justify-content-center">
          <Col md={4} className="mb-4">
            <Card className="h-100 shadow-lg">
              <Card.Body className="text-center p-4">
                <div className="mb-3">
                  <i className="bi bi-person-gear" style={{ fontSize: '3rem', color: '#667eea' }}></i>
                </div>
                <Card.Title>Admin Portal</Card.Title>
                <Card.Text>
                  Access administrative functions and manage the system.
                </Card.Text>
                <Button 
                  as={Link} 
                  to="/admin-login" 
                  variant="primary" 
                  className="w-100"
                >
                  Admin Login
                </Button>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={4} className="mb-4">
            <Card className="h-100 shadow-lg">
              <Card.Body className="text-center p-4">
                <div className="mb-3">
                  <i className="bi bi-person-check" style={{ fontSize: '3rem', color: '#764ba2' }}></i>
                </div>
                <Card.Title>Lecturer Portal</Card.Title>
                <Card.Text>
                  Manage courses, modules, and student tasks.
                </Card.Text>
                <Button 
                  as={Link} 
                  to="/lecturer-login" 
                  variant="primary" 
                  className="w-100"
                >
                  Lecturer Login
                </Button>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={4} className="mb-4">
            <Card className="h-100 shadow-lg">
              <Card.Body className="text-center p-4">
                <div className="mb-3">
                  <i className="bi bi-person" style={{ fontSize: '3rem', color: '#f093fb' }}></i>
                </div>
                <Card.Title>Student Portal</Card.Title>
                <Card.Text>
                  View tasks and update your progress.
                </Card.Text>
                <Button 
                  as={Link} 
                  to="/student-login" 
                  variant="primary" 
                  className="w-100"
                >
                  Student Login
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Home;