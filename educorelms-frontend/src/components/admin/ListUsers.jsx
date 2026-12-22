import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Spinner, Form, InputGroup, Badge, Row, Col } from 'react-bootstrap';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';

const ListUsers = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [userType, setUserType] = useState('lecturers');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalLecturers: 0,
    totalStudents: 0,
    activeUsers: 0
  });

  useEffect(() => {
    loadUsers();
    loadStats();
  }, [userType]);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, users]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      let data;
      if (userType === 'lecturers') {
        data = await adminService.getLecturers();
      } else {
        data = await adminService.getStudents();
      }
      setUsers(data);
    } catch (error) {
      console.error(`Error loading ${userType}:`, error);
      toast.error(`Failed to load ${userType}`);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      // In a real app, you might have a dedicated stats endpoint
      // For now, we'll load both and calculate stats
      const [lecturersData, studentsData] = await Promise.all([
        adminService.getLecturers(),
        adminService.getStudents()
      ]);
      
      setStats({
        totalLecturers: lecturersData.length,
        totalStudents: studentsData.length,
        activeUsers: lecturersData.length + studentsData.length
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const filterUsers = () => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
      return;
    }

    const filtered = users.filter(user =>
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.surname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.studentNumber && user.studentNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.staffNumber && user.staffNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(filtered);
  };

  const getUserTypeBadge = () => {
    return userType === 'lecturers' ? 
      <Badge bg="primary">Lecturers</Badge> : 
      <Badge bg="success">Students</Badge>;
  };

  const getUserId = (user) => {
    return userType === 'lecturers' ? user.lecturerId : user.studentId;
  };

  const getUserIdentifier = (user) => {
    return userType === 'lecturers' ? user.staffNumber : user.studentNumber;
  };

  const getUserRole = () => {
    return userType === 'lecturers' ? 'Lecturer' : 'Student';
  };

  const exportToCSV = () => {
    if (filteredUsers.length === 0) {
      toast.warning('No data to export');
      return;
    }

    const headers = userType === 'lecturers' 
      ? ['Staff Number', 'Name', 'Surname', 'Email', 'Phone']
      : ['Student Number', 'Name', 'Surname', 'Email', 'Gender', 'Phone'];

    const csvData = filteredUsers.map(user => 
      userType === 'lecturers'
        ? [
            user.staffNumber || 'N/A',
            user.name || 'N/A',
            user.surname || 'N/A',
            user.email || 'N/A',
            user.phoneNumber || 'N/A'
          ]
        : [
            user.studentNumber || 'N/A',
            user.name || 'N/A',
            user.surname || 'N/A',
            user.email || 'N/A',
            user.gender || 'N/A',
            user.phoneNumber || 'N/A'
          ]
    );

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${userType}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast.success(`${filteredUsers.length} ${userType} exported to CSV`);
  };

  return (
    <>
      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center bg-primary text-white">
            <Card.Body>
              <h3>{stats.totalLecturers}</h3>
              <p className="mb-0">Total Lecturers</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center bg-success text-white">
            <Card.Body>
              <h3>{stats.totalStudents}</h3>
              <p className="mb-0">Total Students</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center bg-info text-white">
            <Card.Body>
              <h3>{stats.activeUsers}</h3>
              <p className="mb-0">Active Users</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card>
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h5 className="mb-0">List Users by Type</h5>
              <small className="text-muted">View and manage system users</small>
            </div>
            <div className="d-flex align-items-center gap-2">
              <Button 
                variant="outline-success" 
                size="sm" 
                onClick={exportToCSV}
                disabled={filteredUsers.length === 0}
              >
                <i className="bi bi-download"></i> Export CSV
              </Button>
            </div>
          </div>
        </Card.Header>
        
        <Card.Body>
          {/* Filters and Controls */}
          <div className="d-flex align-items-center mb-3 flex-wrap gap-3">
            <div className="d-flex gap-2">
              <Button 
                variant={userType === 'lecturers' ? 'primary' : 'outline-primary'}
                onClick={() => setUserType('lecturers')}
                size="sm"
              >
                <i className="bi bi-person-badge"></i> Lecturers
              </Button>
              <Button 
                variant={userType === 'students' ? 'success' : 'outline-success'}
                onClick={() => setUserType('students')}
                size="sm"
              >
                <i className="bi bi-people"></i> Students
              </Button>
            </div>

            <InputGroup style={{ width: '300px' }}>
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder={`Search ${userType} by name, ID, or email...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>

            <div className="ms-auto">
              <Badge bg="light" text="dark">
                {filteredUsers.length} {userType} found
              </Badge>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-4">
              <Spinner animation="border" role="status" className="text-primary">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
              <div className="mt-2">Loading {userType}...</div>
            </div>
          )}

          {/* Users Table */}
          {!loading && (
            <div className="table-responsive">
              <Table striped hover>
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>{userType === 'lecturers' ? 'Staff Number' : 'Student Number'}</th>
                    <th>Name</th>
                    <th>Surname</th>
                    <th>Email</th>
                    {userType === 'students' && <th>Gender</th>}
                    <th>Phone</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={getUserId(user)}>
                      <td>
                        <code>{getUserId(user)}</code>
                      </td>
                      <td>
                        <strong>{getUserIdentifier(user) || 'N/A'}</strong>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          {user.name}
                          {userType === 'lecturers' && (
                            <i className="bi bi-patch-check-fill text-primary ms-1" title="Lecturer"></i>
                          )}
                        </div>
                      </td>
                      <td>{user.surname}</td>
                      <td>
                        <div className="d-flex align-items-center">
                          {user.email}
                          {user.email && (
                            <i className="bi bi-envelope text-muted ms-1"></i>
                          )}
                        </div>
                      </td>
                      {userType === 'students' && (
                        <td>
                          <Badge 
                            bg={user.gender?.toLowerCase() === 'female' ? 'info' : 'secondary'}
                          >
                            {user.gender || 'N/A'}
                          </Badge>
                        </td>
                      )}
                      <td>
                        {user.phoneNumber ? (
                          <div className="d-flex align-items-center">
                            {user.phoneNumber}
                            <i className="bi bi-telephone text-muted ms-1"></i>
                          </div>
                        ) : (
                          <span className="text-muted">N/A</span>
                        )}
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

              {/* Empty State */}
              {filteredUsers.length === 0 && !loading && (
                <div className="text-center text-muted py-5">
                  <i className="bi bi-inbox" style={{ fontSize: '3rem' }}></i>
                  <div className="mt-3">
                    <h5>No {userType} found</h5>
                    <p>
                      {searchTerm 
                        ? `No ${userType} match your search for "${searchTerm}"`
                        : `No ${userType} found in the system`
                      }
                    </p>
                    {searchTerm && (
                      <Button 
                        variant="outline-primary" 
                        size="sm"
                        onClick={() => setSearchTerm('')}
                      >
                        Clear Search
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Summary Footer */}
          {filteredUsers.length > 0 && !loading && (
            <div className="mt-3 p-3 bg-light rounded">
              <div className="row text-center">
                <div className="col-md-3">
                  <div className="text-primary fw-bold">{filteredUsers.length}</div>
                  <small className="text-muted">Displayed</small>
                </div>
                <div className="col-md-3">
                  <div className="text-success fw-bold">{users.length}</div>
                  <small className="text-muted">Total {userType}</small>
                </div>
                <div className="col-md-3">
                  <div className="text-info fw-bold">
                    {users.filter(u => u.phoneNumber).length}
                  </div>
                  <small className="text-muted">With Phone</small>
                </div>
                <div className="col-md-3">
                  <div className="text-warning fw-bold">
                    {new Set(users.map(u => u.email)).size}
                  </div>
                  <small className="text-muted">Unique Emails</small>
                </div>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>
    </>
  );
};

export default ListUsers;