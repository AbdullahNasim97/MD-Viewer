import React from 'react';
import { IconButton } from '../../ui/IconButton';
import { FormatButton } from './formatButtons';

interface ButtonGroupProps<T> {
  buttons: FormatButton<T>[];
  isLatex: boolean;
  onSelect: (value: T) => void;
}

export function ButtonGroup<T>({ buttons, isLatex, onSelect }: ButtonGroupProps<T>) {
  return (
    <>
      {buttons
        .filter((button) => !(isLatex && button.markdownOnly))
        .map((button) => (
          <IconButton
            key={button.label}
            size="xs"
            icon={button.icon}
            tooltip={button.label}
            // Keep the editor's selection while the button is pressed
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onSelect(button.value)}
          />
        ))}
    </>
  );
}

export const ToolbarDivider: React.FC = () => <div className="w-px h-3.5 bg-neutral-200 dark:bg-line mx-1 shrink-0" />;
