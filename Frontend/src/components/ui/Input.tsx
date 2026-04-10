import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export default function Input({ label, hint, error, className = '', id, ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="mb-4">
      {label && (
        <label
          htmlFor={inputId}
          style={{
            display: 'block',
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--text-2)',
            marginBottom: 6,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        {...props}
        className={className}
        style={{
          width: '100%',
          padding: '11px 14px',
          border: `1.5px solid ${error ? 'var(--red)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-sm)',
          fontSize: 15,
          fontFamily: 'inherit',
          color: 'var(--text)',
          background: '#fff',
          outline: 'none',
          transition: 'border-color 0.15s, box-shadow 0.15s',
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = error ? 'var(--red)' : 'var(--primary)';
          e.currentTarget.style.boxShadow = error
            ? '0 0 0 3px rgba(239,68,68,0.12)'
            : '0 0 0 3px rgba(0,179,134,0.12)';
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = error ? 'var(--red)' : 'var(--border)';
          e.currentTarget.style.boxShadow = 'none';
          props.onBlur?.(e);
        }}
      />
      {hint && !error && (
        <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>{hint}</p>
      )}
      {error && (
        <p style={{ fontSize: 12, color: 'var(--red)', marginTop: 4 }}>{error}</p>
      )}
    </div>
  );
}
