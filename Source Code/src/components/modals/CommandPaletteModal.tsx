import React, { useRef, useEffect } from 'react';
import { Search } from 'lucide-react';
import { useCommandPalette } from '../../hooks/useCommandPalette';
import { CommandPaletteItem } from './CommandPaletteItem';

export const CommandPaletteModal: React.FC = () => {
  const { isOpen, query, setQuery, selectedIndex, setSelectedIndex, filteredItems, handleClose } =
    useCommandPalette();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 30);
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      filteredItems[selectedIndex]?.action();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/45 dark:bg-black/65 backdrop-blur-xs animate-fadeIn select-none"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div className="w-full max-w-xl bg-white dark:bg-[#12151b] border border-neutral-200/90 dark:border-neutral-800 shadow-2xl rounded-lg overflow-hidden flex flex-col animate-scaleUp text-xs text-neutral-800 dark:text-neutral-200">
        <div className="flex items-center px-3.5 py-2.5 border-b border-neutral-200/80 dark:border-neutral-800/80 bg-neutral-50/50 dark:bg-[#161a22]/50 shrink-0">
          <Search className="w-4 h-4 text-neutral-400 mr-2.5 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search commands, open tabs, headings, or files... (Ctrl+P)"
            className="flex-1 bg-transparent text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 text-xs outline-none"
          />
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-neutral-200/70 dark:bg-neutral-800 text-neutral-500 rounded border border-neutral-300/60 dark:border-neutral-700/60">
            ESC
          </kbd>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-1.5 space-y-0.5">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-neutral-400 text-xs">No matching commands or documents found.</div>
          ) : (
            filteredItems.map((item, idx) => (
              <CommandPaletteItem
                key={item.id}
                item={item}
                isSelected={idx === selectedIndex}
                onSelect={item.action}
                onMouseEnter={() => setSelectedIndex(idx)}
              />
            ))
          )}
        </div>

        <div className="flex items-center justify-between px-3.5 py-2 border-t border-neutral-200/70 dark:border-neutral-800/80 bg-neutral-50/50 dark:bg-[#161a22]/50 text-[10px] text-neutral-400 shrink-0">
          <div className="flex items-center space-x-3">
            <span><kbd className="font-mono bg-neutral-200/70 dark:bg-neutral-800 px-1 py-0.5 rounded mr-1">↑↓</kbd>Navigate</span>
            <span><kbd className="font-mono bg-neutral-200/70 dark:bg-neutral-800 px-1 py-0.5 rounded mr-1">↵</kbd>Execute</span>
          </div>
          <span>{filteredItems.length} results</span>
        </div>
      </div>
    </div>
  );
};
