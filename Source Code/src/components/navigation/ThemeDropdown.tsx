import React, { useState } from 'react';
import { Moon, Sun, Coffee, ChevronDown } from 'lucide-react';
import { ThemeMode } from '../../types';

export interface ThemeDropdownProps {
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}

export const ThemeDropdown: React.FC<ThemeDropdownProps> = ({ theme, onThemeChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const icons: Record<string, React.ReactNode> = {
    dark: <Moon className="w-3.5 h-3.5 stroke-[1.75]" />,
    light: <Sun className="w-3.5 h-3.5 stroke-[1.75]" />,
    sepia: <Coffee className="w-3.5 h-3.5 stroke-[1.75]" />,
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        title="Theme Selection (Dark, Light, Sepia)"
        className="no-drag p-1.5 rounded text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center space-x-0.5 transition-colors cursor-pointer"
      >
        {icons[theme] || icons.dark}
        <ChevronDown className="w-2.5 h-2.5 opacity-60" />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-1 w-30 bg-white dark:bg-[#161a22] border border-neutral-200 dark:border-neutral-800 shadow-xl py-1 z-50 text-xs rounded-md animate-fadeIn"
          onMouseLeave={() => setIsOpen(false)}
        >
          <button
            onClick={() => { onThemeChange('dark'); setIsOpen(false); }}
            className="w-full flex items-center space-x-2 px-3 py-1.5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Moon className="w-3.5 h-3.5" />
            <span>Dark</span>
          </button>
          <button
            onClick={() => { onThemeChange('light'); setIsOpen(false); }}
            className="w-full flex items-center space-x-2 px-3 py-1.5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Light</span>
          </button>
          <button
            onClick={() => { onThemeChange('sepia'); setIsOpen(false); }}
            className="w-full flex items-center space-x-2 px-3 py-1.5 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>Sepia</span>
          </button>
        </div>
      )}
    </div>
  );
};
