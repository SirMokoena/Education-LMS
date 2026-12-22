import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';

const TaskModal = ({ show, onHide, task, courses, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    dueDate: '',
    moduleId: ''
  });

  useEffect(() => {
    if (task) {
      setFormData({
        name: task.name || '',
        description: task.description || '',
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        moduleId: task.moduleId || ''
      });
    } else {
      setFormData({
        name: '',
        description: '',
        dueDate: '',
        moduleId: ''
      });
    }
  }, [task]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.dueDate || (!task && !formData.moduleId)) {
      alert('Please fill in all required fields');
      return;
    }

    const taskData = {
      Name: formData.name,
      Description: formData.description,
      DueDate: new Date(formData.dueDate).toISOString(),
      moduleId: formData.moduleId
    };

    onSave(taskData);
  };

  const getModuleOptions = () => {
    const options = [];
    courses.forEach(course => {
      if (course.modules && course.modules.length > 0) {
        course.modules.forEach(module => {
          options.push({
            value: module.moduleId,
            label: `${course.name} - ${module.name}`
          });
        });
      }
    });
    return options;
  };

  const moduleOptions = getModuleOptions();

  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>
          {task ? 'Edit Task' : 'Add New Task'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Task Name *</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Due Date *</Form.Label>
            <Form.Control
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Module *</Form.Label>
            <Form.Select
              name="moduleId"
              value={formData.moduleId}
              onChange={handleChange}
              required={!task}
              disabled={!!task}
            >
              <option value="">Select a module...</option>
              {moduleOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            {task ? 'Update Task' : 'Save Task'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default TaskModal;