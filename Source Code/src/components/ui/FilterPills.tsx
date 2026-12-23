import React from 'react';

interface FilterPillsProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}

/** Chooses which category a list shows */
export function FilterPills<T extends string>({ label, options, value, onChange }: FilterPillsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1 pb-0.5">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`px-2 py-0.5 rounded-xs transition-colors ${
            value === option
              ? 'bg-accent/15 text-accent font-semibold'
              : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-hover'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
