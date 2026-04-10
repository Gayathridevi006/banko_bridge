import React from 'react';

type BadgeVariant = 'green' | 'orange' | 'blue' | 'yellow' | 'red' | 'gray';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
  green:  { background: 'var(--primary-light)',  color: 'var(--primary-dark)' },
  orange: { background: 'var(--accent-light)',   color: 'var(--accent)' },
  blue:   { background: 'var(--blue-light)',     color: 'var(--blue)' },
  yellow: { background: 'var(--yellow-light)',   color: 'var(--yellow)' },
  red:    { background: '#fef2f2',               color: 'var(--red)' },
  gray:   { background: 'var(--bg-3)',           color: 'var(--text-2)' },
};

export default function Badge({ variant = 'gray', children, className }: BadgeProps) {
  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 10px',
        borderRadius: 100,
        fontSize: 12,
        fontWeight: 600,
        ...variantStyles[variant],
      }}
    >
      {children}
    </span>
  );
}
