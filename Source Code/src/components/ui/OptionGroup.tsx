import React from 'react';

interface OptionGroupProps<T extends string> {
  label: string;
  options: readonly (readonly [value: T, label: string])[];
  value: T;
  onChange: (value: T) => void;
}

/** A row of mutually exclusive choices */
export function OptionGroup<T extends string>({ label, options, value, onChange }: OptionGroupProps<T>) {
  return (
    <div role="radiogroup" aria-label={label}>
      <div className="mb-1.5 font-semibold text-neutral-700 dark:text-neutral-300">{label}</div>
      <div className="flex gap-1.5">
        {options.map(([id, text]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={value === id}
            onClick={() => onChange(id)}
            className={`flex-1 py-1.5 px-2 rounded border font-medium transition-colors ${
              value === id
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-400 dark:border-blue-700'
                : 'bg-neutral-50 dark:bg-raised text-neutral-600 dark:text-neutral-300 border-transparent hover:bg-neutral-100 dark:hover:bg-hover'
            }`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

interface CheckOptionProps {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const CheckOption: React.FC<CheckOptionProps> = ({ label, hint, checked, onChange }) => (
  <label className="flex items-center justify-between gap-4 cursor-pointer">
    <span>
      <span className="text-neutral-700 dark:text-neutral-300">{label}</span>
      {hint && <span className="block text-2xs text-muted">{hint}</span>}
    </span>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 shrink-0 accent-blue-600" />
  </label>
);
