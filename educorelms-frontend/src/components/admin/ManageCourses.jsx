import React, { useState, useEffect } from 'react';
import { Table, Button, Form, Card, InputGroup, Spinner, Modal, Badge } from 'react-bootstrap';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [courseFormData, setCourseFormData] = useState({
    courseCode: '',
    name: '',
    description: ''
  });
  const [moduleFormData, setModuleFormData] = useState({
    name: '',
    description: ''
  });

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    filterCourses();
  }, [searchTerm, courses]);

  const loadCourses = async () => {
    try {
      const data = await adminService.getCourses();
      setCourses(data);
    } catch (error) {
      console.error('Error loading courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const filterCourses = () => {
    if (!searchTerm.trim()) {
      setFilteredCourses(courses);
      return;
    }

    const filtered = courses.filter(course =>
      course.courseCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCourses(filtered);
  };

  const handleEditCourse = (course) => {
    setSelectedCourse(course);
    setCourseFormData({
      courseCode: course.courseCode || '',
      name: course.name || course.courseName || '',
      description: course.description || ''
    });
    setShowCourseModal(true);
  };

  const handleAddModule = (course) => {
    setSelectedCourse(course);
    setModuleFormData({
      name: '',
      description: ''
    });
    setSelectedModule(null);
    setShowModuleModal(true);
  };

  const handleEditModule = (course, module) => {
    setSelectedCourse(course);
    setSelectedModule(module);
    setModuleFormData({
      name: module.name || module,
      description: module.description || ''
    });
    setShowModuleModal(true);
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course? This will also delete all associated modules.')) {
      try {
        await adminService.deleteCourse(courseId);
        await loadCourses();
        toast.success('Course deleted successfully');
      } catch (error) {
        console.error('Error deleting course:', error);
        toast.error('Failed to delete course');
      }
    }
  };

  const handleCourseModalClose = () => {
    setShowCourseModal(false);
    setSelectedCourse(null);
    setCourseFormData({
      courseCode: '',
      name: '',
      description: ''
    });
  };

  const handleModuleModalClose = () => {
    setShowModuleModal(false);
    setSelectedCourse(null);
    setSelectedModule(null);
    setModuleFormData({
      name: '',
      description: ''
    });
  };

  const handleCourseFormChange = (e) => {
    const { name, value } = e.target;
    setCourseFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleModuleFormChange = (e) => {
    const { name, value } = e.target;
    setModuleFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    
    if (!courseFormData.name || !courseFormData.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      if (selectedCourse) {
        await adminService.updateCourse(selectedCourse.courseId, courseFormData);
        toast.success('Course updated successfully');
      } else {
        // For adding new course, you would need an addCourse method in adminService
        toast.info('Add course functionality would be implemented here');
      }
      await loadCourses();
      handleCourseModalClose();
    } catch (error) {
      console.error('Error saving course:', error);
      toast.error('Failed to save course');
    }
  };

  const handleSaveModule = async (e) => {
    e.preventDefault();
    
    if (!moduleFormData.name) {
      toast.error('Module name is required');
      return;
    }

    try {
      if (selectedModule) {
        // Update existing module
        if (selectedModule.moduleId) {
          await adminService.updateModule(selectedModule.moduleId, {
            ...moduleFormData,
            courseId: selectedCourse.courseId
          });
          toast.success('Module updated successfully');
        } else {
          toast.info('Module update would be implemented with proper module ID');
        }
      } else {
        // Add new module
        await adminService.addModule(selectedCourse.courseId, moduleFormData);
        toast.success('Module added successfully');
      }
      await loadCourses();
      handleModuleModalClose();
    } catch (error) {
      console.error('Error saving module:', error);
      toast.error('Failed to save module');
    }
  };

  const renderModulesList = (course) => {
    if (!course.modules || course.modules.length === 0) {
      return <Badge bg="secondary">No modules</Badge>;
    }

    return course.modules.map((module, index) => {
      const moduleName = typeof module === 'string' ? module : module.name;
      const moduleId = typeof module === 'object' ? module.moduleId : null;
      
      return (
        <Badge 
          key={index} 
          bg="primary" 
          className="me-1 mb-1 d-inline-flex align-items-center"
          style={{ cursor: 'pointer' }}
          onClick={() => handleEditModule(course, typeof module === 'object' ? module : { name: module })}
        >
          {moduleName}
          <i className="bi bi-pencil ms-1" style={{ fontSize: '0.7rem' }}></i>
        </Badge>
      );
    });
  };

  if (loading) {
    return (
      <Card>
        <Card.Body className="text-center">
          <Spinner animation="border" role="status" className="text-primary">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <div className="mt-2">Loading courses...</div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span className="fw-bold">Manage Courses</span>
          <div className="d-flex gap-2">
            <InputGroup style={{ width: '300px' }}>
              <Form.Control
                type="text"
                placeholder="Search by course code, name, or description"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
            <Button 
              variant="primary" 
              size="sm"
              onClick={() => {
                setSelectedCourse(null);
                setCourseFormData({ courseCode: '', name: '', description: '' });
                setShowCourseModal(true);
              }}
            >
              <i className="bi bi-plus-circle"></i> Add Course
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          <div className="table-responsive">
            <Table striped hover>
              <thead className="table-light">
                <tr>
                  <th>Course Code</th>
                  <th>Course Name</th>
                  <th>Description</th>
                  <th>Modules</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((course) => (
                  <tr key={course.courseId}>
                    <td>
                      <strong>{course.courseCode || 'N/A'}</strong>
                    </td>
                    <td>{course.name || course.courseName}</td>
                    <td>
                      <div style={{ maxWidth: '200px' }}>
                        {course.description || 'No description'}
                      </div>
                    </td>
                    <td>
                      <div className="mb-2">
                        {renderModulesList(course)}
                      </div>
                      <Button
                        variant="outline-success"
                        size="sm"
                        onClick={() => handleAddModule(course)}
                      >
                        <i className="bi bi-plus"></i> Add Module
                      </Button>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <Button
                          variant="warning"
                          size="sm"
                          onClick={() => handleEditCourse(course)}
                        >
                          <i className="bi bi-pencil"></i> Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDeleteCourse(course.courseId)}
                        >
                          <i className="bi bi-trash"></i> Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            {filteredCourses.length === 0 && (
              <div className="text-center text-muted py-4">
                {searchTerm ? 'No courses found matching your search' : 'No courses found'}
              </div>
            )}
          </div>
        </Card.Body>
      </Card>

      {/* Course Modal */}
      <Modal show={showCourseModal} onHide={handleCourseModalClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedCourse ? 'Edit Course' : 'Add New Course'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSaveCourse}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Course Code</Form.Label>
              <Form.Control
                type="text"
                name="courseCode"
                value={courseFormData.courseCode}
                onChange={handleCourseFormChange}
                placeholder="e.g., CS101"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Course Name *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={courseFormData.name}
                onChange={handleCourseFormChange}
                required
                placeholder="Enter course name"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={courseFormData.description}
                onChange={handleCourseFormChange}
                required
                placeholder="Enter course description"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCourseModalClose}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {selectedCourse ? 'Update Course' : 'Add Course'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Module Modal */}
      <Modal show={showModuleModal} onHide={handleModuleModalClose}>
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedModule ? 'Edit Module' : 'Add Module to Course'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSaveModule}>
          <Modal.Body>
            {selectedCourse && (
              <div className="mb-3">
                <strong>Course:</strong> {selectedCourse.name || selectedCourse.courseName}
              </div>
            )}
            
            <Form.Group className="mb-3">
              <Form.Label>Module Name *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={moduleFormData.name}
                onChange={handleModuleFormChange}
                required
                placeholder="Enter module name"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={moduleFormData.description}
                onChange={handleModuleFormChange}
                placeholder="Enter module description (optional)"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleModuleModalClose}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {selectedModule ? 'Update Module' : 'Add Module'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default ManageCourses;