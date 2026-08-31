import React, { useEffect } from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EmployeeProvider, useEmployees } from '../employeeContext.jsx';

// Helper component to interact with the context hook during tests
const TestComponent = ({ testAction }) => {
  const context = useEmployees();
  
  useEffect(() => {
    if (testAction) {
      testAction(context);
    }
  }, []);

  return (
    <div>
      <div data-testid="loading">{context.loading ? 'true' : 'false'}</div>
      <div data-testid="error">{context.error || 'null'}</div>
      <div data-testid="search-error">{context.searchError || 'null'}</div>
      <div data-testid="employee-count">{context.employees.length}</div>
      <div data-testid="countries-count">{context.countries.length}</div>
      <ul>
        {context.employees.map(emp => (
          <li key={emp.id} data-testid={`emp-${emp.id}`}>
            {emp.name} - {emp.email}
          </li>
        ))}
      </ul>
    </div>
  );
};

describe('EmployeeContext API & State Management', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    global.fetch = vi.fn();
  });

  it('should fetch and load all employees', async () => {
    const mockEmployees = [
      { id: '1', name: 'John Doe', email: 'john@example.com', mobile: '1234567890', country: 'Aruba' },
      { id: '2', name: 'Jane Smith', emailId: 'jane@example.com', mobile: '0987654321', country: 'Singapore' },
    ];

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockEmployees,
    });

    const action = (context) => {
      context.fetchEmployees();
    };

    render(
      <EmployeeProvider>
        <TestComponent testAction={action} />
      </EmployeeProvider>
    );

    // Initial state check
    expect(screen.getByTestId('loading')).toHaveTextContent('true');

    // Wait for the state to populate
    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    expect(screen.getByTestId('employee-count')).toHaveTextContent('2');
    expect(screen.getByTestId('emp-1')).toHaveTextContent('John Doe - john@example.com');
    // Checks standard email/emailId mapping fallback
    expect(screen.getByTestId('emp-2')).toHaveTextContent('Jane Smith - jane@example.com');
  });

  it('should handle fetch employee failures gracefully', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      statusText: 'Internal Server Error',
    });

    const action = (context) => {
      context.fetchEmployees();
    };

    render(
      <EmployeeProvider>
        <TestComponent testAction={action} />
      </EmployeeProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    expect(screen.getByTestId('error')).toHaveTextContent('Failed to fetch employees');
  });

  it('should search employee by ID successfully', async () => {
    const mockEmp = { id: '549', name: 'Charlie', email: 'charlie@test.com', mobile: '5555555555', country: 'Azerbaijan' };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockEmp,
    });

    let contextInstance;
    const action = (context) => {
      contextInstance = context;
    };

    render(
      <EmployeeProvider>
        <TestComponent testAction={action} />
      </EmployeeProvider>
    );

    await act(async () => {
      await contextInstance.fetchEmployeeById('549');
    });

    expect(screen.getByTestId('employee-count')).toHaveTextContent('1');
    expect(screen.getByTestId('emp-549')).toHaveTextContent('Charlie');
    expect(screen.getByTestId('search-error')).toHaveTextContent('null');
  });

  it('should set search error if employee ID search returns 404', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    });

    let contextInstance;
    const action = (context) => {
      contextInstance = context;
    };

    render(
      <EmployeeProvider>
        <TestComponent testAction={action} />
      </EmployeeProvider>
    );

    await act(async () => {
      await contextInstance.fetchEmployeeById('999');
    });

    expect(screen.getByTestId('employee-count')).toHaveTextContent('0');
    expect(screen.getByTestId('search-error')).toHaveTextContent('Employee with ID "999" was not found.');
  });

  it('should add a new employee and prepend to the list', async () => {
    const initialEmployees = [
      { id: '1', name: 'Existing', email: 'exist@test.com', country: 'Aruba' }
    ];
    const newEmpResponse = {
      id: '2',
      name: 'New Guy',
      email: 'new@test.com',
      mobile: '9876543210',
      countryId: '1',
    };

    // First fetch resolves existing
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => initialEmployees,
      })
      // Second fetch resolves POST add operation
      .mockResolvedValueOnce({
        ok: true,
        json: async () => newEmpResponse,
      });

    let contextInstance;
    const action = async (context) => {
      contextInstance = context;
      await context.fetchEmployees();
    };

    render(
      <EmployeeProvider>
        <TestComponent testAction={action} />
      </EmployeeProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('employee-count')).toHaveTextContent('1');
    });

    // Populate countries state for dropdown lookup
    contextInstance.countries = [{ id: '1', country: 'Aruba' }];

    await act(async () => {
      const added = await contextInstance.addEmployee({
        name: 'New Guy',
        email: 'new@test.com',
        mobile: '9876543210',
        countryId: '1',
      });
      expect(added).toBe(true);
    });

    expect(screen.getByTestId('employee-count')).toHaveTextContent('2');
    expect(screen.getByTestId('emp-2')).toHaveTextContent('New Guy');
  });

  it('should delete an employee successfully', async () => {
    const initialEmployees = [
      { id: '1', name: 'John Doe', email: 'john@example.com' },
      { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
    ];

    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => initialEmployees,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }), // Delete response
      });

    let contextInstance;
    const action = async (context) => {
      contextInstance = context;
      await context.fetchEmployees();
    };

    render(
      <EmployeeProvider>
        <TestComponent testAction={action} />
      </EmployeeProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('employee-count')).toHaveTextContent('2');
    });

    await act(async () => {
      const deleted = await contextInstance.deleteEmployee('1');
      expect(deleted).toBe(true);
    });

    expect(screen.getByTestId('employee-count')).toHaveTextContent('1');
    expect(screen.queryByTestId('emp-1')).not.toBeInTheDocument();
  });
});
