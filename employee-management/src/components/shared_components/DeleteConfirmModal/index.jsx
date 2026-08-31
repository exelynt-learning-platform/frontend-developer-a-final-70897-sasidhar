import React from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';

export const DeleteConfirmModal = ({ isOpen, employeeName, onConfirm, onCancel, isDeleting }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" data-testid="delete-confirm-modal">
      <div className="modal-content modal-danger animate-zoom">
        <button className="modal-close" onClick={onCancel} aria-label="Close Modal" disabled={isDeleting}>
          <X size={20} />
        </button>
        
        <div className="modal-header">
          <div className="alert-badge">
            <AlertTriangle className="alert-badge-icon" size={24} />
          </div>
          <h2>Confirm Deletion</h2>
        </div>

        <div className="modal-body">
          <p>
            Are you sure you want to delete <strong>{employeeName}</strong>?
          </p>
          <p className="subtext">
            This action cannot be undone. All of their record data will be permanently removed.
          </p>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onCancel} disabled={isDeleting}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? 'Deleting...' : 'Delete Employee'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
