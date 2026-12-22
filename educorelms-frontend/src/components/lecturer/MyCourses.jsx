import React, { useState, useEffect } from 'react';
import { Table, Card, Spinner, Badge, Row, Col, Alert } from 'react-bootstrap';
import { lecturerService } from '../../services/lecturerService';
import { toast } from 'react-toastify';

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalModules: 0,
    totalStudents: 0
  });

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const data = await lecturerService.getMyCourses();
      setCourses(data);
      calculateStats(data);
    } catch (error) {
      console.error('Error loading courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (coursesData) => {
    let totalModules = 0;
    let totalStudents = 0;

    coursesData.forEach(course => {
      if (course.modules) {
        totalModules += course.modules.length;
      }
      // You might want to add student count from your API response
    });

    setStats({
      totalCourses: coursesData.length,
      totalModules,
      totalStudents
    });
  };

  const getModuleBadges = (modules) => {
    if (!modules || modules.length === 0) {
      return <Badge bg="secondary">No modules</Badge>;
    }

    return modules.map((module, index) => (
      <Badge 
        key={index} 
        bg="primary" 
        className="me-1 mb-1"
      >
        {module.name}
      </Badge>
    ));
  };

  if (loading) {
    return (
      <Card>
        <Card.Body className="text-center">
          <Spinner animation="border" role="status" className="text-primary">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <div className="mt-2">Loading your courses...</div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center bg-primary text-white">
            <Card.Body>
              <h3>{stats.totalCourses}</h3>
              <p className="mb-0">Total Courses</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center bg-success text-white">
            <Card.Body>
              <h3>{stats.totalModules}</h3>
              <p className="mb-0">Total Modules</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center bg-info text-white">
            <Card.Body>
              <h3>{stats.totalStudents}</h3>
              <p className="mb-0">Total Students</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="shadow-sm">
        <Card.Header className="bg-primary text-white">
          <h5 className="mb-0">
            <i className="bi bi-book me-2"></i>
            My Courses & Modules
          </h5>
        </Card.Header>
        <Card.Body>
          {courses.length === 0 ? (
            <Alert variant="info" className="text-center">
              <i className="bi bi-info-circle me-2"></i>
              You are not assigned to any courses yet. Please contact administration.
            </Alert>
          ) : (
            <div className="table-responsive">
              <Table striped hover>
                <thead className="table-light">
                  <tr>
                    <th>Course Code</th>
                    <th>Course Name</th>
                    <th>Description</th>
                    <th>Modules</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr key={course.courseId}>
                      <td>
                        <strong>{course.courseCode || 'N/A'}</strong>
                      </td>
                      <td>
                        <strong>{course.name || course.courseName}</strong>
                      </td>
                      <td>
                        <div style={{ maxWidth: '250px' }}>
                          {course.description || 'No description available'}
                        </div>
                      </td>
                      <td>
                        <div style={{ maxWidth: '300px' }}>
                          {getModuleBadges(course.modules)}
                        </div>
                      </td>
                      <td>
                        <Badge bg="success">
                          <i className="bi bi-check-circle me-1"></i>
                          Active
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}

          {/* Summary */}
          {courses.length > 0 && (
            <div className="mt-3 p-3 bg-light rounded">
              <div className="row text-center">
                <div className="col-md-4">
                  <div className="text-primary fw-bold">{courses.length}</div>
                  <small className="text-muted">Courses Assigned</small>
                </div>
                <div className="col-md-4">
                  <div className="text-success fw-bold">{stats.totalModules}</div>
                  <small className="text-muted">Modules to Teach</small>
                </div>
                <div className="col-md-4">
                  <div className="text-info fw-bold">
                    {courses.filter(c => c.modules && c.modules.length > 0).length}
                  </div>
                  <small className="text-muted">Courses with Modules</small>
                </div>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>
    </>
  );
};

export default MyCourses;