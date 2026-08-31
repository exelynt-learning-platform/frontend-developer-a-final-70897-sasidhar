import React from 'react';
import { Edit2, Trash2, Globe, Phone, Mail, Award } from 'lucide-react';
import './index.css';

export const EmployeeTable = ({ employees, onEdit, onDelete }) => {
  return (
    <div className="table-responsive-container" data-testid="employee-table">
      <table className="employee-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Employee Name</th>
            <th>Email</th>
            <th>Mobile</th>
            <th>Country</th>
            <th className="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp.id} className="employee-row">
              <td data-label="ID">
                <span className="badge-id">#{emp.id}</span>
              </td>
              <td data-label="Name">
                <div className="employee-name-cell">
                  <img
                    className="employee-avatar"
                    src={emp.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(emp.name)}`}
                    alt={emp.name}
                    onError={(e) => {
                      e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(emp.name)}`;
                    }}
                  />
                  <div>
                    <div className="emp-full-name">{emp.name}</div>
                    <div className="emp-sub-location">{emp.district ? `${emp.district}, ` : ''}{emp.state || ''}</div>
                  </div>
                </div>
              </td>
              <td data-label="Email">
                <div className="td-flex">
                  <Mail size={14} className="td-icon" />
                  <span>{emp.email}</span>
                </div>
              </td>
              <td data-label="Mobile">
                <div className="td-flex">
                  <Phone size={14} className="td-icon" />
                  <span>{emp.mobile}</span>
                </div>
              </td>
              <td data-label="Country">
                <div className="td-flex">
                  <Globe size={14} className="td-icon" />
                  <span>{emp.country || 'N/A'}</span>
                </div>
              </td>
              <td data-label="Actions" className="text-center actions-td">
                <div className="actions-btn-group">
                  <button
                    className="action-btn btn-edit"
                    onClick={() => onEdit(emp)}
                    title="Edit Profile"
                    aria-label={`Edit ${emp.name}`}
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    className="action-btn btn-delete"
                    onClick={() => onDelete(emp)}
                    title="Delete Profile"
                    aria-label={`Delete ${emp.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeTable;
