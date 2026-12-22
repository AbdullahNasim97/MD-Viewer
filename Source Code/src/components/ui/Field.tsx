import React from 'react';

interface FieldProps {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}

export const CONTROL_CLASS =
  'w-full rounded border border-neutral-200 dark:border-line bg-white dark:bg-canvas text-neutral-900 dark:text-neutral-100 placeholder:text-muted outline-none focus:ring-2 focus:ring-blue-500/40';

/** A form control under its label */
export const Field: React.FC<FieldProps> = ({ label, hint, className = '', children }) => (
  <label className={`block ${className}`}>
    <span className="block mb-1 font-semibold text-neutral-700 dark:text-neutral-300">{label}</span>
    {children}
    {hint && <span className="block mt-1 text-2xs text-muted">{hint}</span>}
  </label>
);
