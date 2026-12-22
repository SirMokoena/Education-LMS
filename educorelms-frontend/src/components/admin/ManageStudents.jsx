import React, { useState, useEffect } from 'react';
import { Table, Button, Form, Card, InputGroup, Spinner, Modal, Alert, Badge } from 'react-bootstrap';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState({
    studentNumber: '',
    name: '',
    surname: '',
    email: '',
    gender: '',
    dateOfBirth: '',
    homeAddress: '',
    phoneNumber: ''
  });
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [searchTerm, students]);

  const loadStudents = async () => {
    try {
      const data = await adminService.getStudents();
      setStudents(data);
    } catch (error) {
      console.error('Error loading students:', error);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const filterStudents = () => {
    if (!searchTerm.trim()) {
      setFilteredStudents(students);
      return;
    }

    const filtered = students.filter(student =>
      student.studentNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.surname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredStudents(filtered);
  };

  const handleAddStudent = () => {
    setIsAdding(true);
    setSelectedStudent(null);
    setFormData({
      studentNumber: '',
      name: '',
      surname: '',
      email: '',
      gender: '',
      dateOfBirth: '',
      homeAddress: '',
      phoneNumber: ''
    });
    setShowModal(true);
  };

  const handleEdit = (student) => {
    setIsAdding(false);
    setSelectedStudent(student);
    setFormData({
      studentNumber: student.studentNumber || '',
      name: student.name || '',
      surname: student.surname || '',
      email: student.email || '',
      gender: student.gender || '',
      dateOfBirth: student.dateOfBirth ? new Date(student.dateOfBirth).toISOString().split('T')[0] : '',
      homeAddress: student.homeAddress || '',
      phoneNumber: student.phoneNumber || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
      try {
        await adminService.deleteStudent(studentId);
        await loadStudents();
        toast.success('Student deleted successfully');
      } catch (error) {
        console.error('Error deleting student:', error);
        toast.error('Failed to delete student');
      }
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setSelectedStudent(null);
    setIsAdding(false);
    setFormData({
      studentNumber: '',
      name: '',
      surname: '',
      email: '',
      gender: '',
      dateOfBirth: '',
      homeAddress: '',
      phoneNumber: ''
    });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    
    if (!formData.studentNumber || !formData.name || !formData.surname || !formData.email) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      if (selectedStudent) {
        // Update existing student
        await adminService.updateStudent(selectedStudent.studentId, formData);
        toast.success('Student updated successfully');
      } else {
        // Add new student
        await adminService.addStudent(formData);
        toast.success('Student added successfully');
      }
      await loadStudents();
      handleModalClose();
    } catch (error) {
      console.error('Error saving student:', error);
      toast.error(`Failed to ${selectedStudent ? 'update' : 'add'} student`);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getGenderBadge = (gender) => {
    if (!gender) return null;
    
    const color = gender.toLowerCase() === 'female' ? 'info' : 'secondary';
    return <Badge bg={color}>{gender}</Badge>;
  };

  if (loading) {
    return (
      <Card>
        <Card.Body className="text-center">
          <Spinner animation="border" role="status" className="text-primary">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <div className="mt-2">Loading students...</div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span className="fw-bold">Manage Students</span>
          <div className="d-flex gap-2">
            <InputGroup style={{ width: '300px' }}>
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search by student number, name, or email"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
            <Button 
              variant="primary" 
              size="sm"
              onClick={handleAddStudent}
            >
              <i className="bi bi-person-plus me-1"></i> Add Student
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          <div className="table-responsive">
            <Table striped hover>
              <thead className="table-light">
                <tr>
                  <th>Student Number</th>
                  <th>Name</th>
                  <th>Surname</th>
                  <th>Gender</th>
                  <th>Date of Birth</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.studentId}>
                    <td>
                      <strong>{student.studentNumber}</strong>
                    </td>
                    <td>{student.name}</td>
                    <td>{student.surname}</td>
                    <td>
                      {getGenderBadge(student.gender)}
                    </td>
                    <td>{formatDate(student.dateOfBirth)}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        {student.email}
                        {student.email && (
                          <i className="bi bi-envelope text-muted ms-1"></i>
                        )}
                      </div>
                    </td>
                    <td>
                      {student.phoneNumber ? (
                        <div className="d-flex align-items-center">
                          {student.phoneNumber}
                          <i className="bi bi-telephone text-muted ms-1"></i>
                        </div>
                      ) : (
                        <span className="text-muted">N/A</span>
                      )}
                    </td>
                    <td>
                      <div style={{ maxWidth: '150px' }}>
                        {student.homeAddress ? (
                          <small title={student.homeAddress}>
                            {student.homeAddress.length > 30 
                              ? `${student.homeAddress.substring(0, 30)}...`
                              : student.homeAddress
                            }
                          </small>
                        ) : (
                          <span className="text-muted">N/A</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleEdit(student)}
                          title="Edit Student"
                        >
                          <i className="bi bi-pencil-square"></i>
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDelete(student.studentId)}
                          title="Delete Student"
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            {filteredStudents.length === 0 && (
              <div className="text-center text-muted py-4">
                {searchTerm ? (
                  <>
                    <i className="bi bi-search" style={{ fontSize: '3rem' }}></i>
                    <div className="mt-2">No students found matching "{searchTerm}"</div>
                    <Button 
                      variant="outline-primary" 
                      size="sm" 
                      className="mt-2"
                      onClick={() => setSearchTerm('')}
                    >
                      Clear Search
                    </Button>
                  </>
                ) : (
                  <>
                    <i className="bi bi-people" style={{ fontSize: '3rem' }}></i>
                    <div className="mt-2">No students found</div>
                    <div className="small mb-3">Add your first student to get started</div>
                    <Button 
                      variant="primary" 
                      className="mt-2"
                      onClick={handleAddStudent}
                    >
                      <i className="bi bi-person-plus me-1"></i> Add Student
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Summary Stats */}
          {filteredStudents.length > 0 && (
            <div className="mt-3 p-3 bg-light rounded">
              <div className="row text-center">
                <div className="col-md-3">
                  <div className="text-primary fw-bold">{filteredStudents.length}</div>
                  <small className="text-muted">Displayed</small>
                </div>
                <div className="col-md-3">
                  <div className="text-success fw-bold">{students.length}</div>
                  <small className="text-muted">Total Students</small>
                </div>
                <div className="col-md-3">
                  <div className="text-info fw-bold">
                    {students.filter(s => s.gender?.toLowerCase() === 'female').length}
                  </div>
                  <small className="text-muted">Female Students</small>
                </div>
                <div className="col-md-3">
                  <div className="text-warning fw-bold">
                    {students.filter(s => s.gender?.toLowerCase() === 'male').length}
                  </div>
                  <small className="text-muted">Male Students</small>
                </div>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Student Modal */}
      <Modal show={showModal} onHide={handleModalClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className={`bi ${isAdding ? 'bi-person-plus' : 'bi-pencil-square'} me-2`}></i>
            {isAdding ? 'Add New Student' : 'Edit Student'}
          </Modal.Title>
        </Modal.Header>
        
        <Form onSubmit={handleSave}>
          <Modal.Body>
            <Alert variant="info" className="small">
              <i className="bi bi-info-circle me-1"></i>
              Fields marked with * are required
            </Alert>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Student Number *</Form.Label>
                  <Form.Control
                    type="text"
                    name="studentNumber"
                    value={formData.studentNumber}
                    onChange={handleFormChange}
                    required
                    placeholder="Enter student number"
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Email Address *</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    required
                    placeholder="Enter email address"
                  />
                </Form.Group>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>First Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    required
                    placeholder="Enter first name"
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Last Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="surname"
                    value={formData.surname}
                    onChange={handleFormChange}
                    required
                    placeholder="Enter last name"
                  />
                </Form.Group>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Gender</Form.Label>
                  <Form.Select
                    name="gender"
                    value={formData.gender}
                    onChange={handleFormChange}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Date of Birth</Form.Label>
                  <Form.Control
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleFormChange}
                    max={new Date().toISOString().split('T')[0]}
                  />
                </Form.Group>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Phone Number</Form.Label>
                  <Form.Control
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleFormChange}
                    placeholder="Enter phone number"
                  />
                </Form.Group>
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Label>Home Address</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="homeAddress"
                value={formData.homeAddress}
                onChange={handleFormChange}
                placeholder="Enter home address"
              />
            </Form.Group>
          </Modal.Body>
          
          <Modal.Footer>
            <Button variant="secondary" onClick={handleModalClose}>
              <i className="bi bi-x-circle me-1"></i> Cancel
            </Button>
            <Button variant="primary" type="submit">
              <i className={`bi ${isAdding ? 'bi-person-plus' : 'bi-check-circle'} me-1`}></i>
              {isAdding ? 'Add Student' : 'Update Student'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default ManageStudents;