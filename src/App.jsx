import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import Inbox from './pages/Inbox';
import NewMessage from './pages/NewMessage';
import Contacts from './pages/Contacts';
import PhoneNumbers from './pages/PhoneNumbers';
import Templates from './pages/Templates';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
// import Users from './pages/Users';
import { useAuth } from './context/AuthContext';

// Protected pages: AuthContext restores the session via supabase.auth.getSession().
// No session -> redirect to /login.
function ProtectedRoute({ children }) {
  const { isAuthenticated, isAuthLoading } = useAuth();
  if (isAuthLoading) return <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">Loading portal...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function AdminRoute({ children }) {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to="/inbox" replace />;
  return children;
}

export default function App() {
  const { isAuthenticated, isAuthLoading } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated && !isAuthLoading ? <Navigate to="/inbox" replace /> : <Login />}
      />
      <Route
        path="/signup"
        element={isAuthenticated && !isAuthLoading ? <Navigate to="/inbox" replace /> : <SignUp />}
      />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/messages/new" element={<NewMessage />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/numbers" element={<AdminRoute><PhoneNumbers /></AdminRoute>} />
        <Route path="/analytics" element={<AdminRoute><Analytics /></AdminRoute>} />
        {/* <Route path="/users" element={<AdminRoute><Users /></AdminRoute>} /> */}
        <Route path="/settings" element={<AdminRoute><Settings /></AdminRoute>} />
      </Route>

      <Route path="/" element={<Navigate to="/inbox" replace />} />
      <Route path="*" element={<Navigate to="/inbox" replace />} />
    </Routes>
  );
}
