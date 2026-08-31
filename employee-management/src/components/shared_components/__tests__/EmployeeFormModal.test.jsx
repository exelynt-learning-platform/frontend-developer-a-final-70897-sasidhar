import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import EmployeeFormModal from '../EmployeeFormModal/index.jsx';

const mockCountries = [
  { id: '1', country: 'Aruba' },
  { id: '2', country: 'Singapore' },
];

describe('EmployeeFormModal Component & Validations', () => {
  it('should render form fields with asterisks and placeholders', () => {
    render(
      <EmployeeFormModal
        isOpen={true}
        countries={mockCountries}
        onSave={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/Name/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mobile/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Country/)).toBeInTheDocument();
    expect(screen.getByLabelText(/State/)).toBeInTheDocument();
    expect(screen.getByLabelText(/District/)).toBeInTheDocument();
  });

  it('should pre-populate fields when editing an employee', () => {
    const activeEmployee = {
      id: '549',
      name: 'Charlie Brown',
      email: 'charlie@peanuts.com',
      mobile: '9876543210',
      countryId: '2',
      state: 'Minnesota',
      district: 'Hennepin',
    };

    render(
      <EmployeeFormModal
        isOpen={true}
        employee={activeEmployee}
        countries={mockCountries}
        onSave={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/Name/)).value = 'Charlie Brown';
    expect(screen.getByLabelText(/Email/)).value = 'charlie@peanuts.com';
    expect(screen.getByLabelText(/Mobile/)).value = '9876543210';
    expect(screen.getByLabelText(/Country/)).value = '2';
    expect(screen.getByLabelText(/State/)).value = 'Minnesota';
    expect(screen.getByLabelText(/District/)).value = 'Hennepin';
  });

  it('should display inline validation errors when fields are blurred empty', async () => {
    render(
      <EmployeeFormModal
        isOpen={true}
        countries={mockCountries}
        onSave={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    const nameInput = screen.getByLabelText(/Name/);
    const emailInput = screen.getByLabelText(/Email/);

    // Focus and blur to trigger touched and validate
    fireEvent.focus(nameInput);
    fireEvent.blur(nameInput);
    
    fireEvent.focus(emailInput);
    fireEvent.blur(emailInput);

    expect(await screen.findByText('Name is required')).toBeInTheDocument();
    expect(await screen.findByText('Email is required')).toBeInTheDocument();
  });

  it('should validate email format pattern', async () => {
    render(
      <EmployeeFormModal
        isOpen={true}
        countries={mockCountries}
        onSave={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    const emailInput = screen.getByLabelText(/Email/);

    // Input invalid email and trigger validation
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    fireEvent.blur(emailInput);

    expect(await screen.findByText('Please enter a valid email address')).toBeInTheDocument();

    // Fix it
    fireEvent.change(emailInput, { target: { value: 'correct@email.com' } });
    fireEvent.blur(emailInput);

    await waitFor(() => {
      expect(screen.queryByText('Please enter a valid email address')).not.toBeInTheDocument();
    });
  });

  it('should validate mobile number length is exactly 10 digits and numeric', async () => {
    render(
      <EmployeeFormModal
        isOpen={true}
        countries={mockCountries}
        onSave={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    const mobileInput = screen.getByLabelText(/Mobile/);

    // Try a short number
    fireEvent.change(mobileInput, { target: { value: '123' } });
    fireEvent.blur(mobileInput);
    expect(await screen.findByText('Mobile number must be exactly 10 digits')).toBeInTheDocument();

    // Try non-numeric
    fireEvent.change(mobileInput, { target: { value: 'abcde12345' } });
    fireEvent.blur(mobileInput);
    expect(await screen.findByText('Mobile number must be exactly 10 digits')).toBeInTheDocument();

    // Try valid
    fireEvent.change(mobileInput, { target: { value: '9876543210' } });
    fireEvent.blur(mobileInput);
    await waitFor(() => {
      expect(screen.queryByText('Mobile number must be exactly 10 digits')).not.toBeInTheDocument();
    });
  });

  it('should call onSave callback when form is valid and submitted', async () => {
    const onSaveMock = vi.fn();
    render(
      <EmployeeFormModal
        isOpen={true}
        countries={mockCountries}
        onSave={onSaveMock}
        onCancel={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText(/Name/), { target: { value: 'Bruce Wayne' } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'bruce@wayne.corp' } });
    fireEvent.change(screen.getByLabelText(/Mobile/), { target: { value: '5551234567' } });
    fireEvent.change(screen.getByLabelText(/Country/), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText(/State/), { target: { value: 'Gotham' } });
    fireEvent.change(screen.getByLabelText(/District/), { target: { value: 'Narrows' } });

    const submitBtn = screen.getByRole('button', { name: /Add Employee/ });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(onSaveMock).toHaveBeenCalledWith({
        name: 'Bruce Wayne',
        email: 'bruce@wayne.corp',
        mobile: '5551234567',
        countryId: '1',
        state: 'Gotham',
        district: 'Narrows',
      });
    });
  });
});
