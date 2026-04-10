import React from 'react';

type AlertVariant = 'success' | 'error' | 'info' | 'warning';

interface AlertProps {
  variant?: AlertVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<AlertVariant, React.CSSProperties> = {
  success: {
    background: 'var(--primary-light)',
    color: 'var(--primary-dark)',
    border: '1px solid rgba(0,179,134,0.25)',
  },
  error: {
    background: '#fef2f2',
    color: 'var(--red)',
    border: '1px solid rgba(239,68,68,0.25)',
  },
  info: {
    background: 'var(--blue-light)',
    color: 'var(--blue)',
    border: '1px solid rgba(59,130,246,0.25)',
  },
  warning: {
    background: 'var(--yellow-light)',
    color: 'var(--yellow)',
    border: '1px solid rgba(245,158,11,0.25)',
  },
};

export default function Alert({ variant = 'info', children, className }: AlertProps) {
  return (
    <div
      className={className}
      style={{
        padding: '12px 16px',
        borderRadius: 'var(--radius-sm)',
        fontSize: 14,
        fontWeight: 500,
        marginBottom: 16,
        lineHeight: 1.5,
        ...variantStyles[variant],
      }}
    >
      {children}
    </div>
  );
}
