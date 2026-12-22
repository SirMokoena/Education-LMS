import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Spinner, Badge, Modal, Form, Alert, InputGroup } from 'react-bootstrap';
import { lecturerService } from '../../services/lecturerService';
import { toast } from 'react-toastify';

const TaskManager = () => {
  const [tasks, setTasks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    dueDate: '',
    moduleId: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const coursesData = await lecturerService.getMyCourses();
      setCourses(coursesData);

      // Load tasks from all modules
      const allTasks = [];
      for (const course of coursesData) {
        if (course.modules && course.modules.length > 0) {
          for (const module of course.modules) {
            const moduleTasks = await lecturerService.getModuleTasks(module.moduleId);
            allTasks.push(...moduleTasks.map(task => ({
              ...task,
              courseName: course.name,
              moduleName: module.name,
              courseId: course.courseId,
              moduleId: module.moduleId
            })));
          }
        }
      }
      setTasks(allTasks);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = () => {
    setEditingTask(null);
    setFormData({
      name: '',
      description: '',
      dueDate: '',
      moduleId: ''
    });
    setShowModal(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setFormData({
      name: task.name || '',
      description: task.description || '',
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
      moduleId: task.moduleId || ''
    });
    setShowModal(true);
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task? Students will no longer see it.')) {
      try {
        await lecturerService.deleteTask(taskId);
        toast.success('Task deleted successfully');
        await loadData();
      } catch (error) {
        console.error('Error deleting task:', error);
        toast.error('Failed to delete task');
      }
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingTask(null);
    setFormData({
      name: '',
      description: '',
      dueDate: '',
      moduleId: ''
    });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.dueDate || !formData.moduleId) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const taskData = {
        Name: formData.name,
        Description: formData.description,
        DueDate: new Date(formData.dueDate).toISOString()
      };

      if (editingTask) {
        await lecturerService.updateTask(editingTask.taskId, taskData);
        toast.success('Task updated successfully');
      } else {
        await lecturerService.createTask(formData.moduleId, taskData);
        toast.success('Task created successfully');
      }
      
      await loadData();
      handleModalClose();
    } catch (error) {
      console.error('Error saving task:', error);
      toast.error('Failed to save task');
    }
  };

  const getStatusBadge = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return <Badge bg="danger">Overdue</Badge>;
    } else if (diffDays === 0) {
      return <Badge bg="warning">Due Today</Badge>;
    } else if (diffDays <= 7) {
      return <Badge bg="info">Due Soon</Badge>;
    } else {
      return <Badge bg="success">Upcoming</Badge>;
    }
  };

  const getModuleOptions = () => {
    const options = [];
    courses.forEach(course => {
      if (course.modules && course.modules.length > 0) {
        course.modules.forEach(module => {
          options.push({
            value: module.moduleId,
            label: `${course.name} - ${module.name}`,
            courseName: course.name,
            moduleName: module.name
          });
        });
      }
    });
    return options;
  };

  const moduleOptions = getModuleOptions();

  if (loading) {
    return (
      <Card>
        <Card.Body className="text-center">
          <Spinner animation="border" role="status" className="text-primary">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <div className="mt-2">Loading your tasks...</div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <Card className="shadow-sm">
        <Card.Header className="bg-secondary text-white d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="bi bi-list-task me-2"></i>
            Manage Tasks
          </h5>
          <Button variant="light" size="sm" onClick={handleCreateTask}>
            <i className="bi bi-plus-circle me-1"></i> Create Task
          </Button>
        </Card.Header>
        <Card.Body>
          {tasks.length === 0 ? (
            <Alert variant="info" className="text-center">
              <i className="bi bi-info-circle me-2"></i>
              No tasks found. Create your first task to get started.
            </Alert>
          ) : (
            <div className="table-responsive">
              <Table striped hover>
                <thead className="table-light">
                  <tr>
                    <th>Task Name</th>
                    <th>Description</th>
                    <th>Module</th>
                    <th>Course</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.taskId}>
                      <td>
                        <strong>{task.name}</strong>
                      </td>
                      <td>
                        <div style={{ maxWidth: '200px' }}>
                          {task.description || 'No description'}
                        </div>
                      </td>
                      <td>{task.moduleName}</td>
                      <td>{task.courseName}</td>
                      <td>
                        {new Date(task.dueDate).toLocaleDateString()}
                      </td>
                      <td>
                        {getStatusBadge(task.dueDate)}
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Button
                            variant="warning"
                            size="sm"
                            onClick={() => handleEditTask(task)}
                          >
                            <i className="bi bi-pencil"></i>
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDeleteTask(task.taskId)}
                          >
                            <i className="bi bi-trash"></i>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}

          {/* Summary */}
          {tasks.length > 0 && (
            <div className="mt-3 p-3 bg-light rounded">
              <div className="row text-center">
                <div className="col-md-3">
                  <div className="text-primary fw-bold">{tasks.length}</div>
                  <small className="text-muted">Total Tasks</small>
                </div>
                <div className="col-md-3">
                  <div className="text-danger fw-bold">
                    {tasks.filter(t => new Date(t.dueDate) < new Date()).length}
                  </div>
                  <small className="text-muted">Overdue</small>
                </div>
                <div className="col-md-3">
                  <div className="text-warning fw-bold">
                    {tasks.filter(t => {
                      const due = new Date(t.dueDate);
                      const today = new Date();
                      return due >= today && due <= new Date(today.setDate(today.getDate() + 7));
                    }).length}
                  </div>
                  <small className="text-muted">Due Soon</small>
                </div>
                <div className="col-md-3">
                  <div className="text-success fw-bold">
                    {new Set(tasks.map(t => t.courseId)).size}
                  </div>
                  <small className="text-muted">Courses with Tasks</small>
                </div>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Task Modal */}
      <Modal show={showModal} onHide={handleModalClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSaveTask}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Task Name *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleFormChange}
                required
                placeholder="Enter task name"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                placeholder="Enter task description (optional)"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Due Date *</Form.Label>
              <Form.Control
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleFormChange}
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Module *</Form.Label>
              <Form.Select
                name="moduleId"
                value={formData.moduleId}
                onChange={handleFormChange}
                required
                disabled={!!editingTask}
              >
                <option value="">Select a module...</option>
                {moduleOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                {editingTask ? 'Module cannot be changed for existing tasks' : 'Select which module this task belongs to'}
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleModalClose}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingTask ? 'Update Task' : 'Create Task'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default TaskManager;