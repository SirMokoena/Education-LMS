import React from 'react';
import { Nav } from 'react-bootstrap';

const Sidebar = ({ items }) => {
  return (
    <div className="bg-light sidebar p-3">
      <h6 className="fw-bold text-uppercase">Dashboard</h6>
      <Nav className="flex-column">
        {items.map((item, index) => (
          <Nav.Link 
            key={index}
            href={item.href}
            className="d-flex align-items-center"
            onClick={item.onClick}
            style={{ cursor: 'pointer' }}
          >
            {item.icon && <i className={`${item.icon} me-2`}></i>}
            {item.label}
          </Nav.Link>
        ))}
      </Nav>
    </div>
  );
};

export default Sidebar;