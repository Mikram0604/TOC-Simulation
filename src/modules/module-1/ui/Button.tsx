import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-fg border border-transparent shadow-xs',
  secondary:
    'bg-elevated text-primary hover:border-accent hover:text-accent border border-subtle',
  outline:
    'bg-surface text-primary hover:border-accent border border-subtle',
  ghost:
    'bg-transparent text-secondary hover:bg-elevated hover:text-primary border border-transparent',
  danger:
    'bg-reject-bg text-reject hover:border-reject border border-reject-border',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-3 py-2 text-sm gap-1.5',
  md: 'min-h-[44px] px-4 py-2 text-sm gap-2',
  lg: 'min-h-[46px] px-5 py-2.5 text-base gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center font-semibold rounded-[var(--radius-sm)] transition-colors duration-150 cursor-pointer select-none
        ${disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
        ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
