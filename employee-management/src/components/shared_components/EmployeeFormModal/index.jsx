import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export const EmployeeFormModal = ({
  isOpen,
  employee,
  countries,
  onSave,
  onCancel,
  isSaving,
}) => {
  const initialFormState = {
    name: '',
    email: '',
    mobile: '',
    countryId: '',
    state: '',
    district: '',
  };

  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Reset or pre-populate form when modal opens or active employee changes
  useEffect(() => {
    if (isOpen) {
      if (employee) {
        // If employee has country but not countryId, try to find match in countries
        let matchedCountryId = employee.countryId || '';
        if (!matchedCountryId && employee.country && countries.length) {
          const match = countries.find(
            c => c.country.toLowerCase() === employee.country.toLowerCase()
          );
          if (match) matchedCountryId = match.id;
        }

        setFormData({
          name: employee.name || '',
          email: employee.email || employee.emailId || '',
          mobile: employee.mobile || '',
          countryId: matchedCountryId,
          state: employee.state || '',
          district: employee.district || '',
        });
      } else {
        setFormData(initialFormState);
      }
      setErrors({});
      setTouched({});
    }
  }, [isOpen, employee, countries]);

  if (!isOpen) return null;

  // Validation function
  const validateField = (name, value) => {
    let error = '';
    const trimmedVal = typeof value === 'string' ? value.trim() : '';

    switch (name) {
      case 'name':
        if (!trimmedVal) {
          error = 'Name is required';
        } else if (trimmedVal.length < 3) {
          error = 'Name must be at least 3 characters';
        } else if (!/^[A-Za-z\s]+$/.test(trimmedVal)) {
          error = 'Name can only contain alphabets and spaces';
        }
        break;
      case 'email':
        if (!trimmedVal) {
          error = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedVal)) {
          error = 'Please enter a valid email address';
        }
        break;
      case 'mobile':
        if (!trimmedVal) {
          error = 'Mobile number is required';
        } else if (!/^\d{10}$/.test(trimmedVal)) {
          error = 'Mobile number must be exactly 10 digits';
        }
        break;
      case 'countryId':
        if (!value) {
          error = 'Please select a country';
        }
        break;
      case 'state':
        if (!trimmedVal) {
          error = 'State is required';
        } else if (trimmedVal.length < 2) {
          error = 'State must be at least 2 characters';
        }
        break;
      case 'district':
        if (!trimmedVal) {
          error = 'District is required';
        } else if (trimmedVal.length < 2) {
          error = 'District must be at least 2 characters';
        }
        break;
      default:
        break;
    }
    return error;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Perform dynamic validation
    const fieldError = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: fieldError }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const fieldError = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: fieldError }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Trigger validation for all fields
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
      }
    });

    setErrors(newErrors);
    
    // Mark all as touched
    const touchedAll = {};
    Object.keys(formData).forEach((key) => {
      touchedAll[key] = true;
    });
    setTouched(touchedAll);

    // If no errors, submit
    if (Object.keys(newErrors).length === 0) {
      onSave(formData);
    }
  };

  const isFormInvalid = Object.keys(formData).some((key) => {
    return validateField(key, formData[key]) !== '';
  });

  return (
    <div className="modal-overlay" data-testid="employee-form-modal">
      <div className="modal-content animate-zoom">
        <button className="modal-close" onClick={onCancel} aria-label="Close Modal" disabled={isSaving}>
          <X size={20} />
        </button>

        <div className="modal-header">
          <h2>{employee ? 'Edit Employee Details' : 'Add New Employee'}</h2>
          <p className="modal-subtitle">
            Please fill out all the fields below to {employee ? 'update' : 'create'} the profile.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body form-grid">
            
            {/* Name Input */}
            <div className={`form-group ${touched.name && errors.name ? 'has-error' : ''}`}>
              <label htmlFor="form-name">Name <span className="required">*</span></label>
              <input
                id="form-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                onBlur={handleBlur}
                placeholder="e.g. John Doe"
                disabled={isSaving}
              />
              {touched.name && errors.name && (
                <span className="error-message" role="alert">{errors.name}</span>
              )}
            </div>

            {/* Email Input */}
            <div className={`form-group ${touched.email && errors.email ? 'has-error' : ''}`}>
              <label htmlFor="form-email">Email Address <span className="required">*</span></label>
              <input
                id="form-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                onBlur={handleBlur}
                placeholder="e.g. john.doe@company.com"
                disabled={isSaving}
              />
              {touched.email && errors.email && (
                <span className="error-message" role="alert">{errors.email}</span>
              )}
            </div>

            {/* Mobile Input */}
            <div className={`form-group ${touched.mobile && errors.mobile ? 'has-error' : ''}`}>
              <label htmlFor="form-mobile">Mobile Number <span className="required">*</span></label>
              <input
                id="form-mobile"
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={handleInputChange}
                onBlur={handleBlur}
                placeholder="10-digit number"
                disabled={isSaving}
              />
              {touched.mobile && errors.mobile && (
                <span className="error-message" role="alert">{errors.mobile}</span>
              )}
            </div>

            {/* Country Select */}
            <div className={`form-group ${touched.countryId && errors.countryId ? 'has-error' : ''}`}>
              <label htmlFor="form-country">Country <span className="required">*</span></label>
              <select
                id="form-country"
                name="countryId"
                value={formData.countryId}
                onChange={handleInputChange}
                onBlur={handleBlur}
                disabled={isSaving}
              >
                <option value="">Select a country...</option>
                {countries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.country}
                  </option>
                ))}
              </select>
              {touched.countryId && errors.countryId && (
                <span className="error-message" role="alert">{errors.countryId}</span>
              )}
            </div>

            {/* State Input */}
            <div className={`form-group ${touched.state && errors.state ? 'has-error' : ''}`}>
              <label htmlFor="form-state">State <span className="required">*</span></label>
              <input
                id="form-state"
                type="text"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                onBlur={handleBlur}
                placeholder="e.g. California"
                disabled={isSaving}
              />
              {touched.state && errors.state && (
                <span className="error-message" role="alert">{errors.state}</span>
              )}
            </div>

            {/* District Input */}
            <div className={`form-group ${touched.district && errors.district ? 'has-error' : ''}`}>
              <label htmlFor="form-district">District <span className="required">*</span></label>
              <input
                id="form-district"
                type="text"
                name="district"
                value={formData.district}
                onChange={handleInputChange}
                onBlur={handleBlur}
                placeholder="e.g. Los Angeles"
                disabled={isSaving}
              />
              {touched.district && errors.district && (
                <span className="error-message" role="alert">{errors.district}</span>
              )}
            </div>

          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving || (Object.keys(touched).length > 0 && isFormInvalid)}
            >
              {isSaving ? 'Saving...' : employee ? 'Update Profile' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeFormModal;
