import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import EmployeeTable from '../Table/index.jsx';

const mockEmployees = [
  {
    id: '101',
    name: 'Tony Stark',
    email: 'tony@stark.com',
    mobile: '9998887776',
    country: 'United States',
    state: 'New York',
    district: 'Manhattan',
  },
  {
    id: '102',
    name: 'Pepper Potts',
    email: 'pepper@stark.com',
    mobile: '8887776665',
    country: 'United States',
    state: 'California',
    district: 'Malibu',
  },
];

describe('EmployeeTable Component', () => {
  it('should render the list of employees with standard fields', () => {
    render(
      <EmployeeTable
        employees={mockEmployees}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    // Verify presence of names
    expect(screen.getByText('Tony Stark')).toBeInTheDocument();
    expect(screen.getByText('Pepper Potts')).toBeInTheDocument();

    // Verify emails
    expect(screen.getByText('tony@stark.com')).toBeInTheDocument();
    expect(screen.getByText('pepper@stark.com')).toBeInTheDocument();

    // Verify mobiles
    expect(screen.getByText('9998887776')).toBeInTheDocument();
    expect(screen.getByText('8887776665')).toBeInTheDocument();

    // Verify countries
    expect(screen.getAllByText('United States')).toHaveLength(2);
  });

  it('should call onEdit with the employee data when clicking edit button', () => {
    const onEditMock = vi.fn();
    render(
      <EmployeeTable
        employees={mockEmployees}
        onEdit={onEditMock}
        onDelete={vi.fn()}
      />
    );

    const editButtons = screen.getAllByRole('button', { name: /Edit/i });
    expect(editButtons).toHaveLength(2);

    // Click edit on the first row (Tony Stark)
    fireEvent.click(editButtons[0]);
    expect(onEditMock).toHaveBeenCalledTimes(1);
    expect(onEditMock).toHaveBeenCalledWith(mockEmployees[0]);
  });

  it('should call onDelete with the employee data when clicking delete button', () => {
    const onDeleteMock = vi.fn();
    render(
      <EmployeeTable
        employees={mockEmployees}
        onEdit={vi.fn()}
        onDelete={onDeleteMock}
      />
    );

    const deleteButtons = screen.getAllByRole('button', { name: /Delete/i });
    expect(deleteButtons).toHaveLength(2);

    // Click delete on the second row (Pepper Potts)
    fireEvent.click(deleteButtons[1]);
    expect(onDeleteMock).toHaveBeenCalledTimes(1);
    expect(onDeleteMock).toHaveBeenCalledWith(mockEmployees[1]);
  });
});
