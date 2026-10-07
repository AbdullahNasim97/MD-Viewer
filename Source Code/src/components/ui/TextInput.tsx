import React from 'react';

export interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  error?: boolean;
}

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  ({ leadingIcon, trailingIcon, error, className = '', ...props }, ref) => {
    return (
      <div className="relative flex items-center w-full">
        {leadingIcon && (
          <span className="absolute left-2.5 text-neutral-400 dark:text-neutral-500 pointer-events-none shrink-0">
            {leadingIcon}
          </span>
        )}
        <input
          ref={ref}
          className={`w-full h-8 text-xs bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 border rounded transition-all focus:outline-none focus:ring-1.5 ${
            leadingIcon ? 'pl-8' : 'pl-2.5'
          } ${trailingIcon ? 'pr-8' : 'pr-2.5'} ${
            error
              ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/30'
              : 'border-neutral-200 dark:border-neutral-800 focus:border-neutral-400 dark:focus:border-neutral-600 focus:ring-blue-500/20'
          } ${className}`}
          {...props}
        />
        {trailingIcon && (
          <span className="absolute right-2.5 text-neutral-400 dark:text-neutral-500 shrink-0">
            {trailingIcon}
          </span>
        )}
      </div>
    );
  }
);

TextInput.displayName = 'TextInput';
