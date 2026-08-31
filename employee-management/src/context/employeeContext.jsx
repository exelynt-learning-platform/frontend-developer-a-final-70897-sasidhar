import React, { createContext, useContext, useState, useCallback } from 'react';

const EmployeeContext = createContext();

const BASE_URL = 'https://669b3f09276e45187d34eb4e.mockapi.io/api/v1';

export const EmployeeProvider = ({ children }) => {
  const [employees, setEmployees] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [error, setError] = useState(null);
  const [errorCountries, setErrorCountries] = useState(null);
  const [searchError, setSearchError] = useState(null);

  // Fetch all employees
  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSearchError(null);
    try {
      const response = await fetch(`${BASE_URL}/employee`);
      if (!response.ok) {
        throw new Error(`Failed to fetch employees: ${response.statusText}`);
      }
      const data = await response.json();
      // Ensure all employees have standard fields mapped correctly
      const formattedData = data.map(emp => ({
        ...emp,
        email: emp.email || emp.emailId || '',
      }));
      setEmployees(formattedData);
    } catch (err) {
      setError(err.message || 'An error occurred while fetching employees.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch all countries
  const fetchCountries = useCallback(async () => {
    setLoadingCountries(true);
    setErrorCountries(null);
    try {
      const response = await fetch(`${BASE_URL}/country`);
      if (!response.ok) {
        throw new Error(`Failed to fetch countries: ${response.statusText}`);
      }
      const data = await response.json();
      setCountries(data);
    } catch (err) {
      setErrorCountries(err.message || 'An error occurred while fetching countries.');
    } finally {
      setLoadingCountries(false);
    }
  }, []);

  // Fetch employee by ID (Search by ID)
  const fetchEmployeeById = useCallback(async (id) => {
    if (!id.trim()) {
      fetchEmployees();
      return;
    }
    setLoading(true);
    setError(null);
    setSearchError(null);
    try {
      const response = await fetch(`${BASE_URL}/employee/${id}`);
      if (!response.ok) {
        if (response.status === 404) {
          setEmployees([]);
          setSearchError(`Employee with ID "${id}" was not found.`);
          return;
        }
        throw new Error(`Error fetching employee: ${response.statusText}`);
      }
      const emp = await response.json();
      const formattedEmp = {
        ...emp,
        email: emp.email || emp.emailId || '',
      };
      setEmployees([formattedEmp]);
    } catch (err) {
      setEmployees([]);
      setSearchError(err.message || 'An error occurred during search.');
    } finally {
      setLoading(false);
    }
  }, [fetchEmployees]);

  // Add Employee
  const addEmployee = useCallback(async (employeeData) => {
    setLoading(true);
    setError(null);
    try {
      // Find country object to store country name
      const countryObj = countries.find(c => c.id === employeeData.countryId);
      const payload = {
        ...employeeData,
        country: countryObj ? countryObj.country : employeeData.country || '',
        createdAt: new Date().toISOString(),
        avatar: employeeData.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(employeeData.name)}`,
      };

      const response = await fetch(`${BASE_URL}/employee`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Failed to create employee: ${response.statusText}`);
      }

      const newEmp = await response.json();
      const formattedNewEmp = {
        ...newEmp,
        email: newEmp.email || newEmp.emailId || '',
      };

      setEmployees(prev => [formattedNewEmp, ...prev]);
      return true;
    } catch (err) {
      setError(err.message || 'Failed to add employee.');
      return false;
    } finally {
      setLoading(false);
    }
  }, [countries]);

  // Update Employee
  const updateEmployee = useCallback(async (id, employeeData) => {
    setLoading(true);
    setError(null);
    try {
      const countryObj = countries.find(c => c.id === employeeData.countryId);
      const payload = {
        ...employeeData,
        country: countryObj ? countryObj.country : employeeData.country || '',
      };

      const response = await fetch(`${BASE_URL}/employee/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Failed to update employee: ${response.statusText}`);
      }

      const updatedEmp = await response.json();
      const formattedUpdatedEmp = {
        ...updatedEmp,
        email: updatedEmp.email || updatedEmp.emailId || '',
      };

      setEmployees(prev =>
        prev.map(emp => (emp.id === id ? formattedUpdatedEmp : emp))
      );
      return true;
    } catch (err) {
      setError(err.message || 'Failed to update employee.');
      return false;
    } finally {
      setLoading(false);
    }
  }, [countries]);

  // Delete Employee
  const deleteEmployee = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${BASE_URL}/employee/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete employee: ${response.statusText}`);
      }

      setEmployees(prev => prev.filter(emp => emp.id !== id));
      return true;
    } catch (err) {
      setError(err.message || 'Failed to delete employee.');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSearchError = useCallback(() => {
    setSearchError(null);
  }, []);

  return (
    <EmployeeContext.Provider
      value={{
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
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
};

export const useEmployees = () => {
  const context = useContext(EmployeeContext);
  if (!context) {
    throw new Error('useEmployees must be used within an EmployeeProvider');
  }
  return context;
};
