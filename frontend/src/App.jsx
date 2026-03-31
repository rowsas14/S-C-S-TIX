import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Terminal from './features/terminal/views/Terminal';
import Returns from './features/terminal/views/Returns';
import Exchanges from './features/terminal/views/Exchanges';
import POSView from './features/terminal/views/POSView';
import TillManagementView from './features/terminal/views/TillManagementView';
import DashboardView from './features/dashboard/views/DashboardView';
import ProductListView from './features/dashboard/views/ProductListView';
import ProductDetailView from './features/dashboard/views/ProductDetailView';
import UserListView from './features/dashboard/views/UserListView';
import VenueOutletView from './features/dashboard/views/VenueOutletView';
import TillSessionListView from './features/dashboard/views/TillSessionListView';
import TillSessionDetailView from './features/dashboard/views/TillSessionDetailView';
import LoginView from './features/auth/views/LoginView';
import { AuthProvider } from './features/auth/context/AuthContext';
import { ProtectedRoute } from './features/auth/components/ProtectedRoute';
import { POSProvider } from './features/terminal/context/POSContext';
import { ToastProvider } from './shared/context/ToastContext';
import { useAuth } from './features/auth/context/AuthContext';

const Home = () => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (['super_admin', 'supervisor', 'store_admin'].includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <Navigate to="/pos" replace />;
};

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <POSProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<LoginView />} />
          
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/pos" element={<ProtectedRoute><Terminal /></ProtectedRoute>} />
          <Route path="/pos/sale" element={<ProtectedRoute><POSView /></ProtectedRoute>} />
          <Route path="/terminal/till-management" element={<ProtectedRoute><TillManagementView /></ProtectedRoute>} />
          <Route path="/returns" element={<ProtectedRoute><Returns /></ProtectedRoute>} />
          <Route path="/exchanges" element={<ProtectedRoute><Exchanges /></ProtectedRoute>} />
          
          {/* Admin Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['super_admin', 'supervisor']}>
                <DashboardView />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/products" 
            element={
              <ProtectedRoute allowedRoles={['super_admin', 'supervisor']}>
                <ProductListView />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/products/:id" 
            element={
              <ProtectedRoute allowedRoles={['super_admin', 'supervisor']}>
                <ProductDetailView />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/tills" 
            element={
              <ProtectedRoute allowedRoles={['super_admin', 'supervisor']}>
                <TillSessionListView />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/tills/:id" 
            element={
              <ProtectedRoute allowedRoles={['super_admin', 'supervisor']}>
                <TillSessionDetailView />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/staff" 
            element={
              <ProtectedRoute allowedRoles={['super_admin', 'supervisor']}>
                <UserListView />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/venues" 
            element={
              <ProtectedRoute allowedRoles={['super_admin', 'supervisor']}>
                <VenueOutletView />
              </ProtectedRoute>
            } 
          />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
        </POSProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
