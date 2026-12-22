import React from 'react';

interface ToolbarButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  isActive?: boolean;
}

/** Compact labelled button; `title` explains it and `children` is the visible text */
export const ToolbarButton: React.FC<ToolbarButtonProps> = ({ icon, isActive, children, className = '', ...props }) => (
  <button
    {...props}
    aria-pressed={isActive}
    className={`shrink-0 h-6 px-1.5 inline-flex items-center gap-1 rounded text-2xs font-medium whitespace-nowrap transition-colors disabled:opacity-40 disabled:pointer-events-none ${
      isActive
        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
        : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-hover'
    } ${className}`}
  >
    {icon}
    {children}
  </button>
);
