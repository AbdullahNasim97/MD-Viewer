import React, { useEffect, useRef } from 'react';
import { Terminal, Hash } from 'lucide-react';

export interface EditorSuggestion {
  label: string;
  insertText: string;
  detail?: string;
  kind?: 'command' | 'environment';
}

export interface EditorSuggestionsPopupProps {
  suggestions: EditorSuggestion[];
  selectedIndex: number;
  onSelect: (item: EditorSuggestion) => void;
  position: { top: number; left: number };
  onClose: () => void;
}

export const EditorSuggestionsPopup: React.FC<EditorSuggestionsPopupProps> = ({
  suggestions,
  selectedIndex,
  onSelect,
  position,
  onClose,
}) => {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    itemRefs.current[selectedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div
      style={{ top: `${position.top}px`, left: `${position.left}px` }}
      className="fixed z-50 w-64 max-h-56 overflow-y-auto bg-white dark:bg-[#161a22] border border-neutral-200/90 dark:border-neutral-800 shadow-xl rounded-md p-1 select-none text-xs animate-fadeIn"
    >
      {suggestions.map((item, idx) => {
        const isSelected = idx === selectedIndex;
        return (
          <div
            key={item.label}
            ref={(el) => (itemRefs.current[idx] = el)}
            onClick={() => onSelect(item)}
            className={`flex items-center justify-between px-2.5 py-1.5 rounded cursor-pointer transition-colors ${
              isSelected
                ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-semibold'
                : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <div className="flex items-center space-x-2 min-w-0 flex-1">
              {item.kind === 'environment' ? (
                <Hash className="w-3.5 h-3.5 text-purple-500 shrink-0" />
              ) : (
                <Terminal className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              )}
              <span className="font-mono text-xs truncate">{item.label}</span>
            </div>
            {item.detail && (
              <span className="text-[10px] text-neutral-400 dark:text-neutral-500 truncate ml-2 font-normal">
                {item.detail}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};
