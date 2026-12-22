import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Spinner, Modal, Form, Alert, Badge } from 'react-bootstrap';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';

const AssignStudents = () => {
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [formData, setFormData] = useState({
    courseId: '',
    studentId: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [assignmentsData, studentsData, coursesData] = await Promise.all([
        adminService.getStudentAssignments(),
        adminService.getStudents(),
        adminService.getCourses()
      ]);
      
      setAssignments(assignmentsData);
      setStudents(studentsData);
      setCourses(coursesData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = () => {
    setFormData({
      courseId: '',
      studentId: ''
    });
    setShowAssignModal(true);
  };

  const handleEdit = (assignment) => {
    setSelectedAssignment(assignment);
    setFormData({
      courseId: assignment.courseId,
      studentId: assignment.studentId
    });
    setShowEditModal(true);
  };

  const handleDelete = (assignment) => {
    setSelectedAssignment(assignment);
    setShowDeleteModal(true);
  };

  const handleModalClose = () => {
    setShowAssignModal(false);
    setShowEditModal(false);
    setShowDeleteModal(false);
    setSelectedAssignment(null);
    setFormData({
      courseId: '',
      studentId: ''
    });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.courseId || !formData.studentId) {
      toast.error('Please select both course and student');
      return;
    }

    try {
      await adminService.assignStudentToCourse(formData.courseId, formData.studentId);
      toast.success('Student assigned successfully');
      await loadData();
      handleModalClose();
    } catch (error) {
      console.error('Error assigning student:', error);
      toast.error('Failed to assign student');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.courseId || !formData.studentId) {
      toast.error('Please select both course and student');
      return;
    }

    try {
      // Delete old assignment and create new one
      await adminService.deleteStudentAssignment(selectedAssignment.courseId, selectedAssignment.studentId);
      await adminService.assignStudentToCourse(formData.courseId, formData.studentId);
      toast.success('Assignment updated successfully');
      await loadData();
      handleModalClose();
    } catch (error) {
      console.error('Error updating assignment:', error);
      toast.error('Failed to update assignment');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await adminService.deleteStudentAssignment(selectedAssignment.courseId, selectedAssignment.studentId);
      toast.success('Assignment deleted successfully');
      await loadData();
      handleModalClose();
    } catch (error) {
      console.error('Error deleting assignment:', error);
      toast.error('Failed to delete assignment');
    }
  };

  const getStudentName = (studentId) => {
    const student = students.find(s => s.studentId === studentId);
    return student ? `${student.name} ${student.surname}` : 'Unknown Student';
  };

  const getCourseName = (courseId) => {
    const course = courses.find(c => c.courseId === courseId);
    return course ? course.name || course.courseName : 'Unknown Course';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isRecentEnrollment = (dateString) => {
    if (!dateString) return false;
    const enrollmentDate = new Date(dateString);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return enrollmentDate > sevenDaysAgo;
  };

  if (loading) {
    return (
      <Card>
        <Card.Body className="text-center">
          <Spinner animation="border" role="status" className="text-primary">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <div className="mt-2">Loading student assignments...</div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <Card className="shadow-sm">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Assign Students to Courses</h5>
          <Button variant="primary" size="sm" onClick={handleAssign}>
            <i className="bi bi-person-plus"></i> Assign Student
          </Button>
        </Card.Header>
        <Card.Body>
          <div className="table-responsive">
            <Table striped hover>
              <thead className="table-light">
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Enrollment Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assignment) => (
                  <tr key={`${assignment.courseId}-${assignment.studentId}`}>
                    <td>
                      <div>
                        <strong>{assignment.studentName || getStudentName(assignment.studentId)}</strong>
                        {assignment.studentNumber && (
                          <div className="text-muted small">
                            Student No: {assignment.studentNumber}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div>
                        <strong>{assignment.courseName || getCourseName(assignment.courseId)}</strong>
                        {assignment.courseCode && (
                          <div className="text-muted small">
                            Code: {assignment.courseCode}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div>
                        {formatDate(assignment.enrollmentDate)}
                        {isRecentEnrollment(assignment.enrollmentDate) && (
                          <Badge bg="success" className="ms-1" title="Recently enrolled">
                            New
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td>
                      <Badge bg="success">Enrolled</Badge>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <Button
                          variant="warning"
                          size="sm"
                          onClick={() => handleEdit(assignment)}
                        >
                          <i className="bi bi-pencil"></i> Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(assignment)}
                        >
                          <i className="bi bi-trash"></i> Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            {assignments.length === 0 && (
              <div className="text-center text-muted py-4">
                <i className="bi bi-people" style={{ fontSize: '3rem' }}></i>
                <div className="mt-2">No student assignments found</div>
                <div className="small mb-3">Assign students to courses to get started</div>
                <Button 
                  variant="primary" 
                  className="mt-2"
                  onClick={handleAssign}
                >
                  <i className="bi bi-person-plus"></i> Assign Your First Student
                </Button>
              </div>
            )}
          </div>

          {/* Summary Stats */}
          {assignments.length > 0 && (
            <div className="mt-4 p-3 bg-light rounded">
              <div className="row text-center">
                <div className="col-md-4">
                  <h4 className="text-primary">{assignments.length}</h4>
                  <small className="text-muted">Total Assignments</small>
                </div>
                <div className="col-md-4">
                  <h4 className="text-success">
                    {assignments.filter(a => isRecentEnrollment(a.enrollmentDate)).length}
                  </h4>
                  <small className="text-muted">Recent Enrollments</small>
                </div>
                <div className="col-md-4">
                  <h4 className="text-info">{new Set(assignments.map(a => a.courseId)).size}</h4>
                  <small className="text-muted">Courses with Students</small>
                </div>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Assign Student Modal */}
      <Modal show={showAssignModal} onHide={handleModalClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Assign Student to Course</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAssignSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Select Student</Form.Label>
              <Form.Select
                name="studentId"
                value={formData.studentId}
                onChange={handleFormChange}
                required
              >
                <option value="">Choose a student...</option>
                {students.map(student => (
                  <option key={student.studentId} value={student.studentId}>
                    {student.studentNumber} - {student.name} {student.surname} ({student.email})
                  </option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                {students.length} students available
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Select Course</Form.Label>
              <Form.Select
                name="courseId"
                value={formData.courseId}
                onChange={handleFormChange}
                required
              >
                <option value="">Choose a course...</option>
                {courses.map(course => (
                  <option key={course.courseId} value={course.courseId}>
                    {course.courseCode ? `${course.courseCode} - ` : ''}{course.name || course.courseName}
                    {course.modules && ` (${course.modules.length} modules)`}
                  </option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                {courses.length} courses available
              </Form.Text>
            </Form.Group>

            <Alert variant="info" className="small">
              <i className="bi bi-info-circle"></i> The student will be enrolled immediately with today's date.
            </Alert>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleModalClose}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              <i className="bi bi-check-lg"></i> Assign Student
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Edit Assignment Modal */}
      <Modal show={showEditModal} onHide={handleModalClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Student Assignment</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditSubmit}>
          <Modal.Body>
            <Alert variant="info" className="small">
              <strong>Current Assignment:</strong><br />
              Student: {selectedAssignment?.studentName}<br />
              Course: {selectedAssignment?.courseName}<br />
              Enrolled: {formatDate(selectedAssignment?.enrollmentDate)}
            </Alert>

            <Form.Group className="mb-3">
              <Form.Label>Select Student</Form.Label>
              <Form.Select
                name="studentId"
                value={formData.studentId}
                onChange={handleFormChange}
                required
              >
                <option value="">Choose a student...</option>
                {students.map(student => (
                  <option key={student.studentId} value={student.studentId}>
                    {student.studentNumber} - {student.name} {student.surname}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Select Course</Form.Label>
              <Form.Select
                name="courseId"
                value={formData.courseId}
                onChange={handleFormChange}
                required
              >
                <option value="">Choose a course...</option>
                {courses.map(course => (
                  <option key={course.courseId} value={course.courseId}>
                    {course.courseCode ? `${course.courseCode} - ` : ''}{course.name || course.courseName}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleModalClose}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Update Assignment
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={handleModalClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Removal</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          <i className="bi bi-person-dash text-danger" style={{ fontSize: '3rem' }}></i>
          <h5 className="mt-3">Remove Student from Course?</h5>
          <p className="text-muted">
            This will remove <strong>{selectedAssignment?.studentName}</strong> from <strong>{selectedAssignment?.courseName}</strong>.
          </p>
          <Alert variant="warning" className="small">
            <i className="bi bi-exclamation-triangle"></i> The student will lose access to this course and its modules.
          </Alert>
        </Modal.Body>
        <Modal.Footer className="justify-content-center">
          <Button variant="secondary" onClick={handleModalClose}>
            Keep Enrollment
          </Button>
          <Button variant="danger" onClick={handleDeleteConfirm}>
            Remove Student
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default AssignStudents;