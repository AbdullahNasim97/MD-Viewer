import React from 'react';
import { Search } from 'lucide-react';
import { useCommandPalette } from '../../hooks/useCommandPalette';
import { CommandPaletteItem } from './CommandPaletteItem';

export const CommandPaletteModal: React.FC = () => {
  const { query, setQuery, selectedIndex, setSelectedIndex, filteredItems, select, close } = useCommandPalette();

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const count = Math.max(1, filteredItems.length);
    if (e.key === 'ArrowDown') setSelectedIndex((i) => (i + 1) % count);
    else if (e.key === 'ArrowUp') setSelectedIndex((i) => (i - 1 + count) % count);
    else if (e.key === 'Enter') select(filteredItems[selectedIndex]);
    else if (e.key === 'Escape') close();
    else return;
    e.preventDefault();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/45 dark:bg-black/65 backdrop-blur-xs animate-fadeIn select-none"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div role="dialog" aria-modal="true" aria-label="Command palette" className="w-full max-w-xl bg-white dark:bg-surface border border-neutral-200 dark:border-line shadow-2xl rounded-lg overflow-hidden flex flex-col text-xs">
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-neutral-200 dark:border-line">
          <Search className="w-4 h-4 text-muted shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search files, commands and headings"
            aria-label="Search files, commands and headings"
            className="flex-1 bg-transparent text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-muted outline-none"
          />
        </div>
        <div role="listbox" className="max-h-[392px] overflow-y-auto p-1.5">
          {filteredItems.map((item, index) => (
            <CommandPaletteItem
              key={item.id}
              item={item}
              isSelected={index === selectedIndex}
              onSelect={() => select(item)}
              onHover={() => index !== selectedIndex && setSelectedIndex(index)}
            />
          ))}
          {filteredItems.length === 0 && <div className="py-8 text-center text-muted">Nothing matches “{query}”.</div>}
        </div>
      </div>
    </div>
  );
};
