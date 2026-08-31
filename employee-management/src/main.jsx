import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import Home from './components/pages/Home/index.jsx';
import { EmployeeProvider } from './context/employeeContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <EmployeeProvider>
      <Home />
    </EmployeeProvider>
  </StrictMode>
);
