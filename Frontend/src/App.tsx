import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore, useAuthModalStore } from '@/store';

import Navbar      from '@/components/layout/Navbar';
import Footer      from '@/components/layout/Footer';
import AuthModal   from '@/components/layout/AuthModal';
import { ToastContainer } from '@/components/ui';

import HomePage      from '@/pages/HomePage';
import ComparePage   from '@/pages/ComparePage';
import EMIPage       from '@/pages/EMIPage';
import PortalsPage   from '@/pages/PortalsPage';
import ContactPage   from '@/pages/ContactPage';
import BankDashboard from '@/pages/BankDashboard';
import UserDashboard from '@/pages/UserDashboard';

// ── Protected Route ───────────────────────────────────────────────────────────
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  const { openAuth }        = useAuthModalStore();

  if (!isAuthenticated) {
    setTimeout(() => openAuth('login'), 0);
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

// ── Dashboard router ──────────────────────────────────────────────────────────
function DashboardPage() {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/" replace />;
  return user.role === 'bank' ? <BankDashboard /> : <UserDashboard />;
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const { authModal } = useAuthModalStore();
  const { pathname }  = useLocation();
  const isDashboard   = pathname === '/dashboard';

  return (
    <>
      <Navbar />

      <div className="page">
        <Routes>
          <Route path="/"        element={<HomePage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/emi"     element={<EMIPage />} />
          <Route path="/portals" element={<PortalsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {!isDashboard && <Footer />}

      {authModal && <AuthModal />}
      <ToastContainer />
    </>
  );
}
