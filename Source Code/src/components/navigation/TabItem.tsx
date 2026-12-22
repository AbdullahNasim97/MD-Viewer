import React, { useEffect, useRef } from 'react';
import { X, FileText, FileCode } from 'lucide-react';
import { DocumentTab } from '../../types';

export interface TabItemProps {
  tab: DocumentTab;
  isActive: boolean;
  onSelect: () => void;
  onClose: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export const TabItem: React.FC<TabItemProps> = ({
  tab,
  isActive,
  onSelect,
  onClose,
  onContextMenu,
}) => {
  const isTex = tab.name.endsWith('.tex') || tab.name.endsWith('.latex');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isActive) ref.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [isActive]);

  return (
    <div
      ref={ref}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && onSelect()}
      onContextMenu={onContextMenu}
      onAuxClick={(e) => e.button === 1 && onClose(e)}
      role="tab"
      aria-selected={isActive}
      className={`group relative flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium border-r border-neutral-200/80 dark:border-[#202530] select-none cursor-pointer transition-colors shrink-0 max-w-[190px] ${
        isActive
          ? 'bg-white dark:bg-[#12151b] text-neutral-900 dark:text-neutral-100 font-semibold border-b-2 border-b-blue-500'
          : 'bg-neutral-50/60 dark:bg-[#161a22]/60 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-[#1a1e27] hover:text-neutral-800 dark:hover:text-neutral-200'
      }`}
      title={tab.path || tab.name}
    >
      {isTex ? (
        <FileCode className="w-3.5 h-3.5 text-purple-500 shrink-0" />
      ) : (
        <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0" />
      )}

      <span className="truncate flex-1 text-[11px]">{tab.name}</span>

      {/* Dirty indicator / Close Button */}
      <div className="flex items-center justify-center w-4 h-4 shrink-0">
        {tab.isDirty && (
          <span className="w-2 h-2 rounded-full bg-amber-500 group-hover:hidden" />
        )}
        <button
          onClick={onClose}
          className={`p-0.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-700 text-muted hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors ${
            tab.isDirty ? 'hidden group-hover:block' : 'opacity-0 group-hover:opacity-100'
          }`}
          title="Close tab (Ctrl+W)"
        >
          <X className="w-3 h-3 stroke-[2]" />
        </button>
      </div>
    </div>
  );
};
