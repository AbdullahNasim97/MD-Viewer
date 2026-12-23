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
    className={`shrink-0 h-5 px-1.5 inline-flex items-center gap-1 rounded-xs text-2xs whitespace-nowrap transition-colors disabled:opacity-40 disabled:pointer-events-none ${
      isActive
        ? 'bg-accent/15 text-accent font-semibold'
        : 'text-ink hover:bg-edge/60'
    } ${className}`}
  >
    {icon}
    {children}
  </button>
);
