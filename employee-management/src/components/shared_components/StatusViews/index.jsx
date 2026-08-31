import React from 'react';
import { Loader2, AlertCircle, Inbox, UserX } from 'lucide-react';
import './index.css';

export const LoadingSpinner = ({ message = 'Loading details...' }) => (
  <div className="status-container loading-container" data-testid="loading-spinner">
    <Loader2 className="spinner-icon animate-spin" size={48} />
    <p className="status-text">{message}</p>
  </div>
);

export const ErrorCard = ({ message, onRetry }) => (
  <div className="status-container error-container" data-testid="error-card">
    <AlertCircle className="error-icon" size={48} />
    <h3>Something went wrong</h3>
    <p className="status-text">{message}</p>
    {onRetry && (
      <button className="btn btn-primary btn-retry" onClick={onRetry}>
        Try Again
      </button>
    )}
  </div>
);

export const EmptyState = ({ title = 'No Employees Found', description = 'Try adding a new employee or adjusting your search.', onAction, actionLabel }) => (
  <div className="status-container empty-container" data-testid="empty-state">
    <UserX className="empty-icon" size={64} />
    <h3>{title}</h3>
    <p className="status-text">{description}</p>
    {onAction && (
      <button className="btn btn-primary" onClick={onAction}>
        {actionLabel || 'Add Employee'}
      </button>
    )}
  </div>
);
