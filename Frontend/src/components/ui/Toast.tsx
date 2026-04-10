import React, { useEffect } from 'react';
import { useToastStore } from '@/store';
import type { Toast as ToastItem } from '@/types';

function ToastItem({ toast }: { toast: ToastItem }) {
  const { removeToast } = useToastStore();

  useEffect(() => {
    const timer = setTimeout(() => removeToast(toast.id), 3500);
    return () => clearTimeout(timer);
  }, [toast.id, removeToast]);

  const bg =
    toast.type === 'success' ? 'var(--primary)'
    : toast.type === 'error' ? 'var(--red)'
    : '#1a1a2e';

  return (
    <div
      onClick={() => removeToast(toast.id)}
      style={{
        background: bg,
        color: '#fff',
        padding: '14px 20px',
        borderRadius: 'var(--radius-sm)',
        fontSize: 14,
        fontWeight: 500,
        boxShadow: 'var(--shadow-md)',
        maxWidth: 340,
        cursor: 'pointer',
        animation: 'fadeInUp 0.3s ease',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        lineHeight: 1.4,
      }}
    >
      <span style={{ flex: 1 }}>{toast.message}</span>
      <span style={{ opacity: 0.7, fontSize: 16, lineHeight: 1 }}>×</span>
    </div>
  );
}

export default function ToastContainer() {
  const { toasts } = useToastStore();

  if (!toasts.length) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        pointerEvents: 'none',
      }}
    >
      {toasts.map((toast) => (
        <div key={toast.id} style={{ pointerEvents: 'auto' }}>
          <ToastItem toast={toast} />
        </div>
      ))}
    </div>
  );
}
