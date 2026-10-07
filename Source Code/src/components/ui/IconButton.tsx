import React from 'react';

export type IconButtonVariant = 'default' | 'ghost' | 'active' | 'danger';
export type IconButtonSize = 'xs' | 'sm' | 'md';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  isActive?: boolean;
  tooltip?: string;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      variant = 'ghost',
      size = 'sm',
      isActive = false,
      tooltip,
      className = '',
      title,
      disabled,
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      xs: 'w-6 h-6 p-1 text-[12px] rounded',
      sm: 'w-7 h-7 p-1.5 text-[14px] rounded',
      md: 'w-8 h-8 p-2 text-[16px] rounded-md',
    }[size];

    const variantClasses = {
      default:
        'text-neutral-700 bg-neutral-100 hover:bg-neutral-200/80 dark:text-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 border border-neutral-200 dark:border-neutral-700/60',
      ghost:
        'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/90 dark:text-neutral-400 dark:hover:text-neutral-100 dark:hover:bg-neutral-800/70 border border-transparent',
      active:
        'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/50 font-semibold',
      danger:
        'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 border border-transparent',
    }[variant];

    const activeOverride = isActive
      ? 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/50'
      : '';

    return (
      <button
        ref={ref}
        disabled={disabled}
        title={tooltip || title}
        aria-label={tooltip || title}
        className={`inline-flex items-center justify-center transition-all select-none focus-visible:outline-none focus-visible:ring-1.5 focus-visible:ring-blue-500/60 disabled:opacity-40 disabled:pointer-events-none cursor-pointer shrink-0 ${sizeClasses} ${variantClasses} ${activeOverride} ${className}`}
        {...props}
      >
        {icon}
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';
