import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  isActive?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'secondary',
      size = 'sm',
      icon,
      trailingIcon,
      isActive = false,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    // Base styling: flat matte, crisp borders, subtle transitions
    const baseClasses =
      'inline-flex items-center justify-center font-medium transition-all select-none focus-visible:outline-none focus-visible:ring-1.5 focus-visible:ring-blue-500/60 disabled:opacity-45 disabled:pointer-events-none cursor-pointer';

    // Size variants
    const sizeClasses = {
      xs: 'h-6 px-2 text-[11px] rounded gap-1',
      sm: 'h-7 px-2.5 text-xs rounded gap-1.5',
      md: 'h-8 px-3.5 text-xs rounded-md gap-2',
      icon: 'h-7 w-7 p-0 rounded items-center justify-center',
    }[size];

    // Aesthetic variants matching Linear / Raycast precision craft
    const variantClasses = {
      primary:
        'bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 shadow-xs border border-transparent font-semibold',
      secondary:
        'bg-neutral-100/90 text-neutral-800 hover:bg-neutral-200/80 dark:bg-neutral-800/80 dark:text-neutral-200 dark:hover:bg-neutral-700/80 border border-neutral-200/70 dark:border-neutral-700/60',
      outline:
        'bg-transparent text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-800',
      ghost:
        'bg-transparent text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/80 dark:text-neutral-400 dark:hover:text-neutral-100 dark:hover:bg-neutral-800/60 border border-transparent',
      danger:
        'bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50 border border-rose-200/80 dark:border-rose-800/60 font-medium',
    }[variant];

    const activeClasses = isActive
      ? 'bg-neutral-200/90 dark:bg-neutral-700 text-neutral-900 dark:text-white font-semibold'
      : '';

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={`${baseClasses} ${sizeClasses} ${variantClasses} ${activeClasses} ${className}`}
        {...props}
      >
        {icon && <span className="shrink-0 leading-none">{icon}</span>}
        {children && <span>{children}</span>}
        {trailingIcon && <span className="shrink-0 leading-none">{trailingIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
