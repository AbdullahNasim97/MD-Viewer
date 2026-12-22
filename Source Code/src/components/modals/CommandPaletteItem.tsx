import React, { useEffect, useRef } from 'react';

export interface PaletteItemData {
  id: string;
  title: string;
  detail?: string;
  badge?: string;
  icon: React.ReactNode;
  run: () => unknown;
}

interface CommandPaletteItemProps {
  item: PaletteItemData;
  isSelected: boolean;
  onSelect: () => void;
  onHover: () => void;
}

export const CommandPaletteItem: React.FC<CommandPaletteItemProps> = ({ item, isSelected, onSelect, onHover }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isSelected) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [isSelected]);

  return (
    <div
      ref={ref}
      role="option"
      aria-selected={isSelected}
      onClick={onSelect}
      onMouseMove={onHover}
      className={`flex items-center gap-2.5 px-2.5 h-7 rounded cursor-pointer ${
        isSelected ? 'bg-blue-50 dark:bg-hover text-neutral-900 dark:text-white' : 'text-neutral-700 dark:text-neutral-300'
      }`}
    >
      <span className="shrink-0">{item.icon}</span>
      <span className="truncate shrink-0 max-w-[60%]">{item.title}</span>
      <span className="truncate flex-1 text-2xs text-muted">{item.detail}</span>
      {item.badge && <span className="shrink-0 text-2xs font-mono text-muted">{item.badge}</span>}
    </div>
  );
};
