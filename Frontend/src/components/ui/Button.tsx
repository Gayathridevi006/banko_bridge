import React from 'react';

type Variant = 'primary' | 'outline' | 'accent' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  loading?: boolean;
  children: React.ReactNode;
}

const variantStyles: Record<Variant, string> = {
  primary: 'bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)] hover:-translate-y-px',
  outline: 'bg-transparent text-[var(--primary)] border border-[var(--primary)] hover:bg-[var(--primary-light)]',
  accent:  'bg-[var(--accent)] text-white hover:bg-[#e85e2a]',
  ghost:   'bg-[var(--bg-3)] text-[var(--text-2)] hover:bg-[var(--border)]',
  danger:  'bg-[#fef2f2] text-[var(--red)] hover:bg-red-100',
};

const sizeStyles: Record<Size, string> = {
  sm: 'px-3.5 py-1.5 text-[13px] rounded-[var(--radius-sm)]',
  md: 'px-5 py-[9px] text-[14px] rounded-[var(--radius-sm)]',
  lg: 'px-7 py-3.5 text-[16px] rounded-[10px]',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  block = false,
  loading = false,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={[
        'inline-flex items-center justify-center gap-1.5 font-semibold cursor-pointer border-none',
        'transition-all duration-150 select-none',
        variantStyles[variant],
        sizeStyles[size],
        block ? 'w-full' : '',
        (disabled || loading) ? 'opacity-60 cursor-not-allowed' : '',
        className,
      ].join(' ')}
    >
      {loading && (
        <span
          className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
          style={{ flexShrink: 0 }}
        />
      )}
      {children}
    </button>
  );
}
