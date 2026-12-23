import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { DocumentTab } from '../../types';

export interface TabItemProps {
  tab: DocumentTab;
  isActive: boolean;
  onSelect: () => void;
  onClose: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export const TabItem: React.FC<TabItemProps> = ({ tab, isActive, onSelect, onClose, onContextMenu }) => {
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
      className={`group flex items-center gap-2 h-full pl-3 pr-1.5 border-r border-edge select-none cursor-pointer shrink-0 max-w-[220px] text-xs transition-colors ${
        isActive ? 'bg-panel text-ink font-semibold shadow-[inset_0_2px_0_rgb(var(--accent))]' : 'text-muted hover:text-ink hover:bg-edge/40'
      }`}
      title={tab.path || tab.name}
    >
      <span className="truncate flex-1">{tab.name}</span>

      {/* Unsaved marker, replaced by the close button on hover */}
      <span className="flex items-center justify-center w-4 h-4 shrink-0">
        {tab.isDirty && <span aria-label="Unsaved changes" className="w-1.5 h-1.5 rounded-full bg-ink group-hover:hidden" />}
        <button
          onClick={onClose}
          className={`p-0.5 rounded-xs text-muted hover:text-ink hover:bg-edge ${tab.isDirty ? 'hidden group-hover:block' : 'opacity-0 group-hover:opacity-100'}`}
          title="Close tab (Ctrl+W)"
        >
          <X className="w-3 h-3" />
        </button>
      </span>
    </div>
  );
};
