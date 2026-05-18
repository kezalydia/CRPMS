import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Cars from './pages/Cars.jsx';
import Services from './pages/Services.jsx';
import ServiceRecords from './pages/ServiceRecords.jsx';
import Payments from './pages/Payments.jsx';
import Reports from './pages/Reports.jsx';

function RequireAuth({ children }) {
  const location = useLocation();
  const token = localStorage.getItem('crpmsToken');
  return token ? children : <Navigate to="/login" state={{ from: location }} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/cars" replace />} />
        <Route path="cars" element={<Cars />} />
        <Route path="services" element={<Services />} />
        <Route path="service-records" element={<ServiceRecords />} />
        <Route path="payments" element={<Payments />} />
        <Route path="reports" element={<Reports />} />
      </Route>
    </Routes>
  );
}
