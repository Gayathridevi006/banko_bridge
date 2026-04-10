import React from 'react';

interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export default function Select({
  label, hint, error, options, placeholder, className = '', id, ...props
}: SelectProps) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="mb-4">
      {label && (
        <label
          htmlFor={selectId}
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
      <select
        id={selectId}
        {...props}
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
          transition: 'border-color 0.15s',
          cursor: 'pointer',
          appearance: 'auto',
        }}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && !error && (
        <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>{hint}</p>
      )}
      {error && (
        <p style={{ fontSize: 12, color: 'var(--red)', marginTop: 4 }}>{error}</p>
      )}
    </div>
  );
}
