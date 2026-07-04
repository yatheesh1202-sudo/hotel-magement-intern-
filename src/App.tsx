import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';

// Pages
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Profile } from './pages/Profile';
import { RoomListing } from './pages/RoomListing';
import { RoomDetails } from './pages/RoomDetails';
import { BookingPage } from './pages/BookingPage';
import { BookingHistory } from './pages/BookingHistory';
import { Payments } from './pages/Payments';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { ReceptionDashboard } from './pages/ReceptionDashboard';

// Route protective wrappers
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useAuth();
  if (loading) return <div className="text-center py-20 animate-pulse text-zinc-400">Loading profile...</div>;
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const RoleProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles: ('admin' | 'receptionist' | 'customer')[] }> = ({ children, allowedRoles }) => {
  const { user, token, loading } = useAuth();
  if (loading) return <div className="text-center py-20 animate-pulse text-zinc-400">Loading role attributes...</div>;
  if (!token || !user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) {
    // If unauthorized, fallback to their respective dashboards
    const fallback = user.role === 'admin' ? '/admin/dashboard' : user.role === 'receptionist' ? '/reception/dashboard' : '/customer/dashboard';
    return <Navigate to={fallback} replace />;
  }
  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Layout>
          <Routes>
            {/* Public Access */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/rooms" element={<RoomListing />} />
            <Route path="/rooms/:id" element={<RoomDetails />} />

            {/* Customer Only protected elements */}
            <Route
              path="/rooms/:id/book"
              element={
                <ProtectedRoute>
                  <BookingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments"
              element={
                <ProtectedRoute>
                  <Payments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/history"
              element={
                <ProtectedRoute>
                  <BookingHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/dashboard"
              element={
                <RoleProtectedRoute allowedRoles={['customer']}>
                  <CustomerDashboard />
                </RoleProtectedRoute>
              }
            />

            {/* Receptionist Protected elements */}
            <Route
              path="/reception/dashboard"
              element={
                <RoleProtectedRoute allowedRoles={['receptionist', 'admin']}>
                  <ReceptionDashboard />
                </RoleProtectedRoute>
              }
            />

            {/* Admin Protected elements */}
            <Route
              path="/admin/dashboard"
              element={
                <RoleProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </RoleProtectedRoute>
              }
            />

            {/* General Settings Profile elements */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Catch-All Route fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
    </AuthProvider>
  );
}
