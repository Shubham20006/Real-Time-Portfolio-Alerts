import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RealtimeProvider } from './context/RealtimeContext';
import { SearchProvider } from './context/SearchContext';
import { initDB } from './services/mockDb';

import MainLayout from './components/layout/MainLayout';
import Navbar from './components/layout/Navbar';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Home from './pages/dashboard/Home';
import Profile from './pages/dashboard/Profile';
import AlertsManager from './pages/alerts/AlertsManager';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <MainLayout>{children}</MainLayout>;
};

const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  if (user) {
    return <Navigate to="/watchlist" replace />;
  }
  return (
    <>
      <Navbar />
      {children}
    </>
  );
};

const AppRoutes = () => {
  useEffect(() => {
    initDB();
  }, []);

  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Protected Routes */}
      <Route path="/watchlist" element={<ProtectedRoute><Home /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/alerts" element={<ProtectedRoute><AlertsManager /></ProtectedRoute>} />
      
      {/* Catch All */}
      <Route path="*" element={<Navigate to="/watchlist" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <RealtimeProvider>
        <SearchProvider>
          <BrowserRouter>
            <Toaster position="top-right" toastOptions={{duration: 4000}} />
            <AppRoutes />
          </BrowserRouter>
        </SearchProvider>
      </RealtimeProvider>
    </AuthProvider>
  );
}
