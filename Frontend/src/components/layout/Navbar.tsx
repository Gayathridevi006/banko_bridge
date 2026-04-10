import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore, useAuthModalStore } from '@/store';
import { Button } from '@/components/ui';

const NAV_LINKS = [
  { label: 'Compare Loans', path: '/compare' },
  { label: 'Bank Portals',  path: '/portals' },
  { label: 'EMI Calculator',path: '/emi' },
  { label: 'Contact',       path: '/contact' },
];

export default function Navbar() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { openAuth } = useAuthModalStore();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: '#fff',
        borderBottom: '1px solid var(--border)',
        padding: '0 32px',
        height: 'var(--nav-height)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 1px 0 var(--border)',
      }}
    >
      {/* Logo */}
      <div
        style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px', cursor: 'pointer' }}
        onClick={() => navigate('/')}
      >
        ban<span style={{ color: 'var(--primary)' }}>ko</span>
      </div>

      {/* Nav Links */}
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        {NAV_LINKS.map(({ label, path }) => {
          const active = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 500,
                fontSize: 14,
                color: active ? 'var(--primary)' : 'var(--text-2)',
                background: active ? 'var(--primary-light)' : 'none',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-2)';
                  (e.currentTarget as HTMLButtonElement).style.color = 'var(--text)';
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  (e.currentTarget as HTMLButtonElement).style.background = 'none';
                  (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-2)';
                }
              }}
            >
              {label}
            </button>
          );
        })}

        {/* Auth buttons */}
        {isAuthenticated && user ? (
          <>
            <button
              onClick={() => navigate('/dashboard')}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 500,
                fontSize: 14,
                color: location.pathname === '/dashboard' ? 'var(--primary)' : 'var(--text-2)',
                background: location.pathname === '/dashboard' ? 'var(--primary-light)' : 'none',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {user.role === 'bank' ? '🏦 Dashboard' : '👤 My Account'}
            </button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" size="sm" onClick={() => openAuth('login')}>
              Login
            </Button>
            <Button variant="primary" size="sm" onClick={() => openAuth('signup')}>
              Sign Up Free
            </Button>
          </>
        )}
      </div>
    </nav>
  );
}
