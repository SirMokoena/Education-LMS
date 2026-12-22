import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Spinner, Badge, Form, Alert, Row, Col } from 'react-bootstrap';
import { studentService } from '../../services/studentService';
import { toast } from 'react-toastify';

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completed: 0,
    inProgress: 0,
    notStarted: 0,
    overdue: 0
  });

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    filterTasks();
    calculateStats();
  }, [statusFilter, tasks]);

  const loadTasks = async () => {
    try {
      const data = await studentService.getTasks();
      setTasks(data);
    } catch (error) {
      console.error('Error loading tasks:', error);
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const filterTasks = () => {
    if (statusFilter === 'ALL') {
      setFilteredTasks(tasks);
    } else {
      setFilteredTasks(tasks.filter(task => task.status === statusFilter));
    }
  };

  const calculateStats = () => {
    const completed = tasks.filter(task => task.status === 'Complete').length;
    const inProgress = tasks.filter(task => task.status === 'In Progress').length;
    const notStarted = tasks.filter(task => task.status === 'Not Started').length;
    const overdue = tasks.filter(task => {
      if (task.status === 'Complete') return false;
      const dueDate = new Date(task.dueDate);
      const today = new Date();
      return dueDate < today;
    }).length;

    setStats({
      totalTasks: tasks.length,
      completed,
      inProgress,
      notStarted,
      overdue
    });
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await studentService.updateTaskStatus(taskId, newStatus);
      toast.success('Task status updated successfully');
      await loadTasks(); // Reload to get updated data
    } catch (error) {
      console.error('Error updating task status:', error);
      toast.error('Failed to update task status');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Complete':
        return <Badge bg="success">Complete</Badge>;
      case 'In Progress':
        return <Badge bg="warning">In Progress</Badge>;
      case 'Not Started':
        return <Badge bg="secondary">Not Started</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  const getDueDateBadge = (dueDate, status) => {
    if (status === 'Complete') {
      return <Badge bg="success">Completed</Badge>;
    }

    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return <Badge bg="danger">Overdue</Badge>;
    } else if (diffDays === 0) {
      return <Badge bg="warning">Due Today</Badge>;
    } else if (diffDays <= 3) {
      return <Badge bg="info">Due in {diffDays} days</Badge>;
    } else {
      return <Badge bg="light" text="dark">{diffDays} days left</Badge>;
    }
  };

  const getPriorityBadge = (dueDate, status) => {
    if (status === 'Complete') return null;

    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return <Badge bg="danger" className="ms-1">High Priority</Badge>;
    } else if (diffDays <= 2) {
      return <Badge bg="warning" className="ms-1" text="dark">Medium Priority</Badge>;
    }
    return null;
  };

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
      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={2}>
          <Card className="text-center bg-primary text-white">
            <Card.Body className="p-3">
              <h4>{stats.totalTasks}</h4>
              <small>Total Tasks</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="text-center bg-success text-white">
            <Card.Body className="p-3">
              <h4>{stats.completed}</h4>
              <small>Completed</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="text-center bg-warning text-white">
            <Card.Body className="p-3">
              <h4>{stats.inProgress}</h4>
              <small>In Progress</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="text-center bg-secondary text-white">
            <Card.Body className="p-3">
              <h4>{stats.notStarted}</h4>
              <small>Not Started</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="text-center bg-danger text-white">
            <Card.Body className="p-3">
              <h4>{stats.overdue}</h4>
              <small>Overdue</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="text-center bg-info text-white">
            <Card.Body className="p-3">
              <h4>
                {stats.totalTasks > 0 
                  ? Math.round((stats.completed / stats.totalTasks) * 100)
                  : 0
                }%
              </h4>
              <small>Completion</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="shadow-sm">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-0">My Tasks</h5>
            <small className="text-muted">Tasks for your enrolled modules</small>
          </div>
          <div className="d-flex align-items-center gap-2">
            <Form.Select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ width: 'auto' }}
              size="sm"
            >
              <option value="ALL">All Statuses</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Complete">Complete</option>
            </Form.Select>
            <Button 
              variant="outline-primary" 
              size="sm" 
              onClick={loadTasks}
            >
              <i className="bi bi-arrow-clockwise"></i> Refresh
            </Button>
          </div>
        </Card.Header>

        <Card.Body>
          {tasks.length === 0 ? (
            <Alert variant="info" className="text-center">
              <i className="bi bi-check-circle me-2" style={{ fontSize: '1.5rem' }}></i>
              <h5>No tasks assigned yet!</h5>
              <p className="mb-0">You don't have any tasks assigned to your modules. Check back later or contact your lecturer.</p>
            </Alert>
          ) : filteredTasks.length === 0 ? (
            <Alert variant="warning" className="text-center">
              <i className="bi bi-filter me-2" style={{ fontSize: '1.5rem' }}></i>
              <h5>No tasks match your filter</h5>
              <p className="mb-0">Try changing the status filter to see different tasks.</p>
            </Alert>
          ) : (
            <div className="table-responsive">
              <Table striped hover>
                <thead className="table-light">
                  <tr>
                    <th>Module</th>
                    <th>Task Name</th>
                    <th>Description</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map(task => (
                    <tr key={task.taskId} className={task.status === 'Complete' ? 'table-success' : ''}>
                      <td>
                        <strong>{task.moduleName}</strong>
                      </td>
                      <td>
                        <strong>{task.name}</strong>
                      </td>
                      <td>
                        <div style={{ maxWidth: '200px' }}>
                          {task.description || 'No description provided'}
                        </div>
                      </td>
                      <td>
                        <div>
                          {new Date(task.dueDate).toLocaleDateString()}
                          <div>
                            {getDueDateBadge(task.dueDate, task.status)}
                          </div>
                        </div>
                      </td>
                      <td>
                        {getStatusBadge(task.status)}
                      </td>
                      <td>
                        {getPriorityBadge(task.dueDate, task.status)}
                      </td>
                      <td>
                        <Form.Select 
                          size="sm"
                          value={task.status}
                          onChange={(e) => handleStatusChange(task.taskId, e.target.value)}
                          style={{ minWidth: '140px' }}
                        >
                          <option value="Not Started">Not Started</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Complete">Complete</option>
                        </Form.Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}

          {/* Progress Bar */}
          {stats.totalTasks > 0 && (
            <div className="mt-4">
              <div className="d-flex justify-content-between mb-2">
                <span>Overall Progress</span>
                <span>
                  {stats.completed} of {stats.totalTasks} tasks completed
                  ({Math.round((stats.completed / stats.totalTasks) * 100)}%)
                </span>
              </div>
              <div className="progress" style={{ height: '10px' }}>
                <div 
                  className="progress-bar bg-success" 
                  style={{ 
                    width: `${(stats.completed / stats.totalTasks) * 100}%` 
                  }}
                ></div>
                <div 
                  className="progress-bar bg-warning" 
                  style={{ 
                    width: `${(stats.inProgress / stats.totalTasks) * 100}%` 
                  }}
                ></div>
                <div 
                  className="progress-bar bg-secondary" 
                  style={{ 
                    width: `${(stats.notStarted / stats.totalTasks) * 100}%` 
                  }}
                ></div>
              </div>
              <div className="d-flex justify-content-between mt-1 small text-muted">
                <span>Completed: {stats.completed}</span>
                <span>In Progress: {stats.inProgress}</span>
                <span>Not Started: {stats.notStarted}</span>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>
    </>
  );
};

export default MyTasks;