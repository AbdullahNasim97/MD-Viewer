import React from 'react';
import { CornerDownLeft } from 'lucide-react';

export interface PaletteItemData {
  id: string;
  category: 'Tabs' | 'Commands' | 'Headings' | 'Recent';
  title: string;
  subtitle?: string;
  badge?: string;
  icon: React.ReactNode;
  action: () => void;
}

export interface CommandPaletteItemProps {
  item: PaletteItemData;
  isSelected: boolean;
  onSelect: () => void;
  onMouseEnter: () => void;
}

export const CommandPaletteItem: React.FC<CommandPaletteItemProps> = ({
  item,
  isSelected,
  onSelect,
  onMouseEnter,
}) => {
  return (
    <div
      onClick={onSelect}
      onMouseEnter={onMouseEnter}
      className={`flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-colors ${
        isSelected
          ? 'bg-neutral-100 dark:bg-neutral-800/90 text-neutral-900 dark:text-white font-medium'
          : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
      }`}
    >
      <div className="flex items-center space-x-2.5 min-w-0 flex-1">
        <span className="shrink-0">{item.icon}</span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs">{item.title}</div>
          {item.subtitle && (
            <div className="text-[10px] text-neutral-400 dark:text-neutral-500 truncate">
              {item.subtitle}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-2 shrink-0 ml-3">
        {item.badge && (
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-200/70 dark:bg-neutral-700/70 text-neutral-600 dark:text-neutral-300 border border-neutral-300/50 dark:border-neutral-600/50">
            {item.badge}
          </span>
        )}
        {isSelected && (
          <CornerDownLeft className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" />
        )}
      </div>
    </div>
  );
};
