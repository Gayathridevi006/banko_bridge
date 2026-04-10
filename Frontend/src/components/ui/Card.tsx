import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: number | string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export default function Card({
  children,
  className = '',
  hover = false,
  padding = 24,
  style,
  onClick,
}: CardProps) {
  return (
    <div
      className={className}
      onClick={onClick}
      style={{
        background: '#fff',
        borderRadius: 'var(--radius)',
        border: '1px solid var(--border)',
        padding,
        boxShadow: 'var(--shadow)',
        transition: hover ? 'all 0.2s' : undefined,
        cursor: onClick ? 'pointer' : undefined,
        ...style,
      }}
      onMouseEnter={
        hover
          ? (e) => {
              (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-md)';
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
            }
          : undefined
      }
      onMouseLeave={
        hover
          ? (e) => {
              (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow)';
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}
