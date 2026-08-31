import React from 'react';
import './index.css';

export const Header = ({ employeeCount = 0, onAddClick, onRefreshClick }) => (
  <header className="header-bg-container">
    <div className="logo-container">
      <div className="logo-icon-wrapper">
        <span className="material-symbols-outlined logo-icon">badge</span>
      </div>
      <div>
        <h2>Employee Directory</h2>
        <p className="employee-count-badge">Total: {employeeCount}</p>
      </div>
    </div>
    <div className="action-buttons-container">
      <button
        className="header-btn btn-icon-only"
        onClick={onRefreshClick}
        title="Refresh Directory"
        aria-label="Refresh Directory"
      >
        <span className="material-symbols-outlined">refresh</span>
      </button>
      <button
        className="header-btn btn-add"
        onClick={onAddClick}
        title="Add New Employee"
      >
        <span className="material-symbols-outlined">add</span>
        <span>Add Employee</span>
      </button>
    </div>
  </header>
);

export default Header;