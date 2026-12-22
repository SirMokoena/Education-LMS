import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Spinner, Modal, Form, Alert } from 'react-bootstrap';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';

const AssignLecturers = () => {
  const [assignments, setAssignments] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [formData, setFormData] = useState({
    courseId: '',
    lecturerId: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [assignmentsData, lecturersData, coursesData] = await Promise.all([
        adminService.getLecturerAssignments(),
        adminService.getLecturers(),
        adminService.getCourses()
      ]);
      
      setAssignments(assignmentsData);
      setLecturers(lecturersData);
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
      lecturerId: ''
    });
    setShowAssignModal(true);
  };

  const handleEdit = (assignment) => {
    setSelectedAssignment(assignment);
    setFormData({
      courseId: assignment.courseId,
      lecturerId: assignment.lecturerId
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
      lecturerId: ''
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
    
    if (!formData.courseId || !formData.lecturerId) {
      toast.error('Please select both course and lecturer');
      return;
    }

    try {
      await adminService.assignLecturerToCourse(formData.courseId, formData.lecturerId);
      toast.success('Lecturer assigned successfully');
      await loadData();
      handleModalClose();
    } catch (error) {
      console.error('Error assigning lecturer:', error);
      toast.error('Failed to assign lecturer');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.courseId || !formData.lecturerId) {
      toast.error('Please select both course and lecturer');
      return;
    }

    try {
      // Delete old assignment and create new one
      await adminService.deleteLecturerAssignment(selectedAssignment.courseId);
      await adminService.assignLecturerToCourse(formData.courseId, formData.lecturerId);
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
      await adminService.deleteLecturerAssignment(selectedAssignment.courseId);
      toast.success('Assignment deleted successfully');
      await loadData();
      handleModalClose();
    } catch (error) {
      console.error('Error deleting assignment:', error);
      toast.error('Failed to delete assignment');
    }
  };

  const getLecturerName = (lecturerId) => {
    const lecturer = lecturers.find(l => l.lecturerId === lecturerId);
    return lecturer ? `${lecturer.name} ${lecturer.surname}` : 'Unknown Lecturer';
  };

  const getLecturerStaffNumber = (lecturerId) => {
    const lecturer = lecturers.find(l => l.lecturerId === lecturerId);
    return lecturer ? lecturer.staffNumber : 'N/A';
  };

  const getCourseName = (courseId) => {
    const course = courses.find(c => c.courseId === courseId);
    return course ? course.name || course.courseName : 'Unknown Course';
  };

  const getCourseCode = (courseId) => {
    const course = courses.find(c => c.courseId === courseId);
    return course ? course.courseCode : 'N/A';
  };

  if (loading) {
    return (
      <Card>
        <Card.Body className="text-center">
          <Spinner animation="border" role="status" className="text-primary">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <div className="mt-2">Loading assignments...</div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <Card className="shadow-sm">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Assign Lecturers to Courses</h5>
          <Button variant="primary" size="sm" onClick={handleAssign}>
            <i className="bi bi-person-plus"></i> Assign Lecturer
          </Button>
        </Card.Header>
        <Card.Body>
          <div className="table-responsive">
            <Table striped hover>
              <thead className="table-light">
                <tr>
                  <th>Lecturer</th>
                  <th>Course</th>
                  <th>Staff Number</th>
                  <th>Course Code</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assignment) => {
                  const lecturerName = assignment.lecturerName || getLecturerName(assignment.lecturerId);
                  const staffNumber = assignment.staffNumber || getLecturerStaffNumber(assignment.lecturerId);
                  const courseName = assignment.courseName || getCourseName(assignment.courseId);
                  const courseCode = assignment.courseCode || getCourseCode(assignment.courseId);
                  
                  return (
                    <tr key={`${assignment.courseId}-${assignment.lecturerId}`}>
                      <td>
                        <strong>{lecturerName}</strong>
                        <div className="text-muted small">
                          Email: {assignment.email || 'N/A'}
                        </div>
                      </td>
                      <td>
                        <strong>{courseName}</strong>
                      </td>
                      <td>
                        <code>{staffNumber}</code>
                      </td>
                      <td>
                        <code>{courseCode}</code>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Button
                            variant="outline-warning"
                            size="sm"
                            onClick={() => handleEdit(assignment)}
                            title="Edit Assignment"
                          >
                            <i className="bi bi-pencil-square"></i>
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDelete(assignment)}
                            title="Delete Assignment"
                          >
                            <i className="bi bi-trash"></i>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
            {assignments.length === 0 && (
              <div className="text-center text-muted py-4">
                <i className="bi bi-inbox" style={{ fontSize: '3rem' }}></i>
                <div className="mt-2">No lecturer assignments found</div>
                <Button 
                  variant="primary" 
                  className="mt-2"
                  onClick={handleAssign}
                >
                  Assign Your First Lecturer
                </Button>
              </div>
            )}
          </div>

          {/* Summary Stats */}
          {assignments.length > 0 && (
            <div className="mt-3 p-3 bg-light rounded">
              <div className="row text-center">
                <div className="col-md-3">
                  <div className="text-primary fw-bold">{assignments.length}</div>
                  <small className="text-muted">Total Assignments</small>
                </div>
                <div className="col-md-3">
                  <div className="text-success fw-bold">
                    {new Set(assignments.map(a => a.lecturerId)).size}
                  </div>
                  <small className="text-muted">Lecturers Assigned</small>
                </div>
                <div className="col-md-3">
                  <div className="text-info fw-bold">
                    {new Set(assignments.map(a => a.courseId)).size}
                  </div>
                  <small className="text-muted">Courses with Lecturers</small>
                </div>
                <div className="col-md-3">
                  <div className="text-warning fw-bold">
                    {assignments.filter(a => a.staffNumber && a.staffNumber !== 'N/A').length}
                  </div>
                  <small className="text-muted">With Staff Numbers</small>
                </div>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Assign Lecturer Modal */}
      <Modal show={showAssignModal} onHide={handleModalClose}>
        <Modal.Header closeButton>
          <Modal.Title>Assign Lecturer to Course</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAssignSubmit}>
          <Modal.Body>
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

            <Form.Group className="mb-3">
              <Form.Label>Select Lecturer</Form.Label>
              <Form.Select
                name="lecturerId"
                value={formData.lecturerId}
                onChange={handleFormChange}
                required
              >
                <option value="">Choose a lecturer...</option>
                {lecturers.map(lecturer => (
                  <option key={lecturer.lecturerId} value={lecturer.lecturerId}>
                    {lecturer.staffNumber} - {lecturer.name} {lecturer.surname} ({lecturer.email})
                  </option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                {lecturers.length} lecturers available
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleModalClose}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Assign Lecturer
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Edit Assignment Modal */}
      <Modal show={showEditModal} onHide={handleModalClose}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Lecturer Assignment</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditSubmit}>
          <Modal.Body>
            <Alert variant="info" className="small">
              <strong>Current Assignment:</strong><br />
              Lecturer: {selectedAssignment?.lecturerName || getLecturerName(selectedAssignment?.lecturerId)}<br />
              Course: {selectedAssignment?.courseName || getCourseName(selectedAssignment?.courseId)}
            </Alert>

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

            <Form.Group className="mb-3">
              <Form.Label>Select Lecturer</Form.Label>
              <Form.Select
                name="lecturerId"
                value={formData.lecturerId}
                onChange={handleFormChange}
                required
              >
                <option value="">Choose a lecturer...</option>
                {lecturers.map(lecturer => (
                  <option key={lecturer.lecturerId} value={lecturer.lecturerId}>
                    {lecturer.staffNumber} - {lecturer.name} {lecturer.surname}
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
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          <i className="bi bi-exclamation-triangle text-warning" style={{ fontSize: '3rem' }}></i>
          <h5 className="mt-3">Are you sure?</h5>
          <p className="text-muted">
            This will remove <strong>{selectedAssignment?.lecturerName || getLecturerName(selectedAssignment?.lecturerId)}</strong> from teaching <strong>{selectedAssignment?.courseName || getCourseName(selectedAssignment?.courseId)}</strong>.
          </p>
        </Modal.Body>
        <Modal.Footer className="justify-content-center">
          <Button variant="secondary" onClick={handleModalClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteConfirm}>
            Delete Assignment
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default AssignLecturers;