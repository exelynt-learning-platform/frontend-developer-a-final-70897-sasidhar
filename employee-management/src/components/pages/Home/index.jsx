import React, { useEffect, useState, useTransition } from 'react';
import { useEmployees } from '../../../context/employeeContext.jsx';
import Header from '../../Header/index.jsx';
import SearchBar from '../../shared_components/SearchBar/index.jsx';
import EmployeeTable from '../../shared_components/Table/index.jsx';
import EmployeeFormModal from '../../shared_components/EmployeeFormModal/index.jsx';
import DeleteConfirmModal from '../../shared_components/DeleteConfirmModal/index.jsx';
import { LoadingSpinner, ErrorCard, EmptyState } from '../../shared_components/StatusViews/index.jsx';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import './index.css';

const Home = () => {
  const {
    employees,
    countries,
    loading,
    loadingCountries,
    error,
    errorCountries,
    searchError,
    fetchEmployees,
    fetchCountries,
    fetchEmployeeById,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    clearSearchError,
  } = useEmployees();

  // Modal and active selection states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Transition hook for smooth state transitions
  const [isPending, startTransition] = useTransition();

  // Load initial data
  useEffect(() => {
    fetchEmployees();
    fetchCountries();
  }, [fetchEmployees, fetchCountries]);

  // Toast feedback auto-dismiss helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Search logic
  const handleSearch = (query) => {
    startTransition(() => {
      setSearchQuery(query);
      const trimmed = query.trim();
      if (/^\d+$/.test(trimmed)) {
        // Numeric search: fetch directly from API
        fetchEmployeeById(trimmed);
      } else {
        clearSearchError();
        if (!trimmed) {
          fetchEmployees();
        }
      }
    });
  };

  const handleClearSearch = () => {
    startTransition(() => {
      setSearchQuery('');
      clearSearchError();
      fetchEmployees();
    });
  };

  // Create or Update form submission
  const handleSaveEmployee = async (formData) => {
    setIsSaving(true);
    let success = false;
    if (selectedEmployee) {
      success = await updateEmployee(selectedEmployee.id, formData);
      if (success) {
        showToast('Employee profile updated successfully!', 'success');
      } else {
        showToast(error || 'Failed to update employee.', 'error');
      }
    } else {
      success = await addEmployee(formData);
      if (success) {
        showToast('New employee added successfully!', 'success');
      } else {
        showToast(error || 'Failed to create employee.', 'error');
      }
    }
    setIsSaving(false);
    if (success) {
      setIsFormOpen(false);
      setSelectedEmployee(null);
    }
  };

  // Delete execution
  const handleDeleteConfirm = async () => {
    if (!selectedEmployee) return;
    setIsDeleting(true);
    const success = await deleteEmployee(selectedEmployee.id);
    setIsDeleting(false);
    setIsDeleteOpen(false);
    if (success) {
      showToast('Employee deleted successfully!', 'success');
    } else {
      showToast(error || 'Failed to delete employee.', 'error');
    }
    setSelectedEmployee(null);
  };

  // Modal open helpers
  const handleAddClick = () => {
    setSelectedEmployee(null);
    setIsFormOpen(true);
  };

  const handleEditClick = (emp) => {
    setSelectedEmployee(emp);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (emp) => {
    setSelectedEmployee(emp);
    setIsDeleteOpen(true);
  };

  // Local filtering for string query (e.g. name, email, country)
  const filteredEmployees = employees.filter((emp) => {
    const trimmed = searchQuery.trim();
    if (!trimmed || /^\d+$/.test(trimmed)) {
      return true; // Already handled by API search-by-ID or general list load
    }
    const q = trimmed.toLowerCase();
    return (
      (emp.name && emp.name.toLowerCase().includes(q)) ||
      (emp.email && emp.email.toLowerCase().includes(q)) ||
      (emp.country && emp.country.toLowerCase().includes(q))
    );
  });

  const isGlobalError = error && !isFormOpen && !isDeleteOpen;

  return (
    <div className="home-page-bg-container">
      <Header
        employeeCount={employees.length}
        onAddClick={handleAddClick}
        onRefreshClick={() => {
          handleClearSearch();
          showToast('Directory list reloaded', 'success');
        }}
      />

      {/* Toast Notification Banner */}
      {toast && (
        <div className={`toast-banner toast-${toast.type} animate-slide-in`} role="alert">
          {toast.type === 'success' ? (
            <CheckCircle2 size={18} className="toast-icon" />
          ) : (
            <AlertCircle size={18} className="toast-icon" />
          )}
          <span className="toast-message">{toast.message}</span>
          <button className="toast-close" onClick={() => setToast(null)} aria-label="Dismiss Alert">
            <X size={14} />
          </button>
        </div>
      )}

      <main className="dashboard-content">
        <div className="dashboard-header-card">
          <h1>Employee Management Portal</h1>
          <p>
            Search, update, and manage your global team records instantly. Filter by numeric employee ID or general terms.
          </p>
          
          <SearchBar
            onSearch={handleSearch}
            onClear={handleClearSearch}
            isLoading={loading}
          />
        </div>

        {/* State Display Router */}
        {loading && employees.length === 0 ? (
          <LoadingSpinner message="Fetching employee directory..." />
        ) : isGlobalError ? (
          <ErrorCard message={error} onRetry={fetchEmployees} />
        ) : searchError ? (
          <EmptyState
            title="No Employee Found"
            description={searchError}
            onAction={handleClearSearch}
            actionLabel="Reset Search"
          />
        ) : filteredEmployees.length === 0 ? (
          <EmptyState
            title={searchQuery ? 'No Match Found' : 'Directory is Empty'}
            description={
              searchQuery
                ? `No matching records found for "${searchQuery}". Try other search terms.`
                : 'Get started by adding your first employee to the directory.'
            }
            onAction={searchQuery ? handleClearSearch : handleAddClick}
            actionLabel={searchQuery ? 'Clear Filters' : 'Add First Employee'}
          />
        ) : (
          <div className={`table-wrapper ${isPending ? 'opacity-50' : ''}`}>
            <EmployeeTable
              employees={filteredEmployees}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
            />
          </div>
        )}
      </main>

      {/* Add / Edit Form Modal */}
      <EmployeeFormModal
        isOpen={isFormOpen}
        employee={selectedEmployee}
        countries={countries}
        onSave={handleSaveEmployee}
        onCancel={() => {
          setIsFormOpen(false);
          setSelectedEmployee(null);
        }}
        isSaving={isSaving}
      />

      {/* Confirm Delete Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        employeeName={selectedEmployee ? selectedEmployee.name : ''}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setIsDeleteOpen(false);
          setSelectedEmployee(null);
        }}
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default Home;