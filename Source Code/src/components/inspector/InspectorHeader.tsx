import React from 'react';
import { List, FolderTree, MessageSquare, Activity, X } from 'lucide-react';
import { RightPanelTab } from '../../types';
import { IconButton } from '../ui/IconButton';

export interface InspectorHeaderProps {
  activeTab: RightPanelTab;
  onTabChange: (tab: RightPanelTab) => void;
  onClose: () => void;
  unresolvedCommentsCount?: number;
}

export const InspectorHeader: React.FC<InspectorHeaderProps> = ({
  activeTab,
  onTabChange,
  onClose,
  unresolvedCommentsCount = 0,
}) => {
  return (
    <div className="h-9 border-b border-neutral-200/80 dark:border-[#222732] bg-neutral-50/70 dark:bg-[#151821]/70 px-2 flex items-center justify-between select-none shrink-0">
      <div className="flex items-center space-x-1">
        <button
          onClick={() => onTabChange('outline')}
          className={`px-2 py-1 rounded text-xs font-medium flex items-center space-x-1.5 transition-colors ${
            activeTab === 'outline'
              ? 'bg-white dark:bg-[#1a1e28] text-neutral-900 dark:text-white shadow-xs font-semibold'
              : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
          }`}
        >
          <List className="w-3.5 h-3.5" />
          <span>Outline</span>
        </button>

        <button
          onClick={() => onTabChange('explorer')}
          className={`px-2 py-1 rounded text-xs font-medium flex items-center space-x-1.5 transition-colors ${
            activeTab === 'explorer'
              ? 'bg-white dark:bg-[#1a1e28] text-neutral-900 dark:text-white shadow-xs font-semibold'
              : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
          }`}
        >
          <FolderTree className="w-3.5 h-3.5" />
          <span>Explorer</span>
        </button>

        <button
          onClick={() => onTabChange('comments' as any)}
          className={`relative px-2 py-1 rounded text-xs font-medium flex items-center space-x-1.5 transition-colors ${
            activeTab === ('comments' as any)
              ? 'bg-white dark:bg-[#1a1e28] text-neutral-900 dark:text-white shadow-xs font-semibold'
              : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Notes</span>
          {unresolvedCommentsCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[9px] flex items-center justify-center font-bold ml-1">
              {unresolvedCommentsCount}
            </span>
          )}
        </button>
      </div>

      <IconButton
        icon={<X className="w-3.5 h-3.5" />}
        size="xs"
        onClick={onClose}
        tooltip="Close Inspector (Alt+P)"
      />
    </div>
  );
};
