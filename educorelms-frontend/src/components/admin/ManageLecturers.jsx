import React, { useState, useEffect } from 'react';
import { Table, Button, Form, Card, InputGroup, Spinner, Modal, Alert, Badge } from 'react-bootstrap';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';

const ManageLecturers = () => {
  const [lecturers, setLecturers] = useState([]);
  const [filteredLecturers, setFilteredLecturers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedLecturer, setSelectedLecturer] = useState(null);
  const [formData, setFormData] = useState({
    staffNumber: '',
    name: '',
    surname: '',
    email: '',
    phoneNumber: ''
  });
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    loadLecturers();
  }, []);

  useEffect(() => {
    filterLecturers();
  }, [searchTerm, lecturers]);

  const loadLecturers = async () => {
    try {
      const data = await adminService.getLecturers();
      setLecturers(data);
    } catch (error) {
      console.error('Error loading lecturers:', error);
      toast.error('Failed to load lecturers');
    } finally {
      setLoading(false);
    }
  };

  const filterLecturers = () => {
    if (!searchTerm.trim()) {
      setFilteredLecturers(lecturers);
      return;
    }

    const filtered = lecturers.filter(lecturer =>
      lecturer.staffNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lecturer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lecturer.surname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lecturer.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredLecturers(filtered);
  };

  const handleAddLecturer = () => {
    setIsAdding(true);
    setSelectedLecturer(null);
    setFormData({
      staffNumber: '',
      name: '',
      surname: '',
      email: '',
      phoneNumber: ''
    });
    setShowModal(true);
  };

  const handleEdit = (lecturer) => {
    setIsAdding(false);
    setSelectedLecturer(lecturer);
    setFormData({
      staffNumber: lecturer.staffNumber || '',
      name: lecturer.name || '',
      surname: lecturer.surname || '',
      email: lecturer.email || '',
      phoneNumber: lecturer.phoneNumber || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (lecturerId) => {
    if (window.confirm('Are you sure you want to delete this lecturer? This action cannot be undone.')) {
      try {
        await adminService.deleteLecturer(lecturerId);
        await loadLecturers();
        toast.success('Lecturer deleted successfully');
      } catch (error) {
        console.error('Error deleting lecturer:', error);
        toast.error('Failed to delete lecturer');
      }
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setSelectedLecturer(null);
    setIsAdding(false);
    setFormData({
      staffNumber: '',
      name: '',
      surname: '',
      email: '',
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
    
    if (!formData.staffNumber || !formData.name || !formData.surname || !formData.email) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      if (selectedLecturer) {
        // Update existing lecturer
        await adminService.updateLecturer(selectedLecturer.lecturerId, formData);
        toast.success('Lecturer updated successfully');
      } else {
        // Add new lecturer
        await adminService.addLecturer(formData);
        toast.success('Lecturer added successfully');
      }
      await loadLecturers();
      handleModalClose();
    } catch (error) {
      console.error('Error saving lecturer:', error);
      toast.error(`Failed to ${selectedLecturer ? 'update' : 'add'} lecturer`);
    }
  };

  if (loading) {
    return (
      <Card>
        <Card.Body className="text-center">
          <Spinner animation="border" role="status" className="text-primary">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <div className="mt-2">Loading lecturers...</div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span className="fw-bold">Manage Lecturers</span>
          <div className="d-flex gap-2">
            <InputGroup style={{ width: '300px' }}>
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search by staff number, name, or email"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
            <Button 
              variant="primary" 
              size="sm"
              onClick={handleAddLecturer}
            >
              <i className="bi bi-person-plus me-1"></i> Add Lecturer
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          <div className="table-responsive">
            <Table striped hover>
              <thead className="table-light">
                <tr>
                  <th>Staff Number</th>
                  <th>Name</th>
                  <th>Surname</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLecturers.map((lecturer) => (
                  <tr key={lecturer.lecturerId}>
                    <td>
                      <strong>{lecturer.staffNumber}</strong>
                    </td>
                    <td>{lecturer.name}</td>
                    <td>{lecturer.surname}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        {lecturer.email}
                        {lecturer.email && (
                          <i className="bi bi-envelope text-muted ms-1"></i>
                        )}
                      </div>
                    </td>
                    <td>
                      {lecturer.phoneNumber ? (
                        <div className="d-flex align-items-center">
                          {lecturer.phoneNumber}
                          <i className="bi bi-telephone text-muted ms-1"></i>
                        </div>
                      ) : (
                        <span className="text-muted">N/A</span>
                      )}
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleEdit(lecturer)}
                          title="Edit Lecturer"
                        >
                          <i className="bi bi-pencil-square"></i>
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDelete(lecturer.lecturerId)}
                          title="Delete Lecturer"
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            {filteredLecturers.length === 0 && (
              <div className="text-center text-muted py-4">
                {searchTerm ? (
                  <>
                    <i className="bi bi-search" style={{ fontSize: '3rem' }}></i>
                    <div className="mt-2">No lecturers found matching "{searchTerm}"</div>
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
                    <i className="bi bi-person-badge" style={{ fontSize: '3rem' }}></i>
                    <div className="mt-2">No lecturers found</div>
                    <div className="small mb-3">Add your first lecturer to get started</div>
                    <Button 
                      variant="primary" 
                      className="mt-2"
                      onClick={handleAddLecturer}
                    >
                      <i className="bi bi-person-plus me-1"></i> Add Lecturer
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Summary Stats */}
          {filteredLecturers.length > 0 && (
            <div className="mt-3 p-3 bg-light rounded">
              <div className="row text-center">
                <div className="col-md-4">
                  <div className="text-primary fw-bold">{filteredLecturers.length}</div>
                  <small className="text-muted">Displayed</small>
                </div>
                <div className="col-md-4">
                  <div className="text-success fw-bold">{lecturers.length}</div>
                  <small className="text-muted">Total Lecturers</small>
                </div>
                <div className="col-md-4">
                  <div className="text-info fw-bold">
                    {lecturers.filter(l => l.phoneNumber).length}
                  </div>
                  <small className="text-muted">With Phone</small>
                </div>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Lecturer Modal */}
      <Modal show={showModal} onHide={handleModalClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className={`bi ${isAdding ? 'bi-person-plus' : 'bi-pencil-square'} me-2`}></i>
            {isAdding ? 'Add New Lecturer' : 'Edit Lecturer'}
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
                  <Form.Label>Staff Number *</Form.Label>
                  <Form.Control
                    type="text"
                    name="staffNumber"
                    value={formData.staffNumber}
                    onChange={handleFormChange}
                    required
                    placeholder="Enter staff number"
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

            <Form.Group className="mb-3">
              <Form.Label>Phone Number</Form.Label>
              <Form.Control
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleFormChange}
                placeholder="Enter phone number (optional)"
              />
            </Form.Group>
          </Modal.Body>
          
          <Modal.Footer>
            <Button variant="secondary" onClick={handleModalClose}>
              <i className="bi bi-x-circle me-1"></i> Cancel
            </Button>
            <Button variant="primary" type="submit">
              <i className={`bi ${isAdding ? 'bi-person-plus' : 'bi-check-circle'} me-1`}></i>
              {isAdding ? 'Add Lecturer' : 'Update Lecturer'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default ManageLecturers;