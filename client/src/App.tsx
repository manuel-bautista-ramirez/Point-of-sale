import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Sidebar from './components/Sidebar';
import Login     from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS       from './pages/POS';
import Products  from './pages/Products';
import Reports   from './pages/Reports';
import Admin     from './pages/Admin';
import Invoices   from './pages/Invoices';
import Promotions from './pages/Promotions';
import Shifts     from './pages/Shifts';
import EmailReports from './pages/EmailReports';
import Refunds   from './pages/Refunds';
import Suppliers from './pages/Suppliers';
import PaymentMethods from './pages/PaymentMethods';
import Locations from './pages/Locations';
import ServicePayments from './pages/ServicePayments';
import AuditLogs from './pages/AuditLogs';
import Customers from './pages/Customers';
import BusinessConfig from './pages/BusinessConfig';
import { useMemo } from 'react';

function PrivateLayout() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <span className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/pos"       element={<POS />} />
          <Route path="/products"  element={<Products />} />
          <Route path="/reports"    element={<Reports />} />
          <Route path="/shifts"     element={<Shifts />} />
          <Route path="/invoices"   element={<Invoices />} />
          <Route path="/promotions" element={<Promotions />} />
          <Route path="/email-reports" element={<EmailReports />} />
          <Route path="/refunds"    element={<Refunds />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/payment-methods" element={<PaymentMethods />} />
          <Route path="/locations" element={<Locations />} />
          <Route path="/service-payments" element={<ServicePayments />} />
          <Route path="/audit" element={<AuditLogs />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/business-config" element={<BusinessConfig />} />
          <Route path="/admin"      element={<Admin />} />
          <Route path="*"          element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route path="/login" element={<LoginGuard />} />
            <Route path="/*"     element={<PrivateLayout />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

function LoginGuard() {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <span className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
    </div>
  );
  
  return user ? <Navigate to="/dashboard" replace /> : <Login />;
}
