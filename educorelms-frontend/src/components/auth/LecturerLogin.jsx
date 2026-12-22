import React, { useState } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LecturerLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      await login(email, password, 'lecturer');
      navigate('/lecturer-portal');
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="login-box shadow-lg" style={{ 
      background: 'rgba(255, 255, 255, 0.95)',
      borderRadius: '30px'
    }}>
      <Card.Body className="p-4">
        <div className="login-header text-center mb-4">
          <h2 className="fw-bold">Lecturer Login</h2>
          <p className="text-muted">Enter your credentials to access the lecturer portal</p>
        </div>
        
        {error && (
          <Alert variant="danger" className="mb-3">
            {error}
          </Alert>
        )}
        
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Control
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="input-field"
              style={{
                width: '100%',
                height: '60px',
                fontSize: '17px',
                padding: '0 25px',
                borderRadius: '30px',
                border: 'none',
                boxShadow: '0px 5px 10px 1px rgba(0,0,0, 0.05)',
                outline: 'none',
                transition: '0.3s'
              }}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Control
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="input-field"
              style={{
                width: '100%',
                height: '60px',
                fontSize: '17px',
                padding: '0 25px',
                borderRadius: '30px',
                border: 'none',
                boxShadow: '0px 5px 10px 1px rgba(0,0,0, 0.05)',
                outline: 'none',
                transition: '0.3s'
              }}
            />
          </Form.Group>

          <div className="forgot d-flex justify-content-between align-items-center mb-4">
            <section className="d-flex align-items-center">
              <input type="checkbox" id="check-lecturer" className="me-2" />
              <label htmlFor="check-lecturer" className="mb-0" style={{ fontSize: '14px' }}>
                Remember me
              </label>
            </section>
            <section>
              <a href="#" className="text-decoration-none" style={{ fontSize: '14px' }}>
                Forgot password?
              </a>
            </section>
          </div>

          <div className="input-submit">
            <Button
              type="submit"
              className="submit-btn w-100"
              disabled={loading}
              style={{
                width: '100%',
                height: '60px',
                background: '#e8e8e8',
                border: 'none',
                borderRadius: '30px',
                cursor: 'pointer',
                transition: '0.3s',
                fontSize: '16px',
                fontWeight: '500',
                color: '#000'
              }}
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </div>
        </Form>

        <div className="sign-up-link text-center mt-4">
          <span>Back to </span>
          <Link to="/" className="text-decoration-none fw-bold">Home</Link>
        </div>
      </Card.Body>

      <style>{`
        .input-field:focus {
          width: 105% !important;
        }
        
        .submit-btn:hover {
          background: #3647aa !important;
          transform: scale(1.05, 1);
          color: white !important;
        }
      `}</style>
    </Card>
  );
};

export default LecturerLogin;