import React from 'react';
import { FolderOpen, Copy, X, XCircle, ArrowRight } from 'lucide-react';
import { DocumentTab } from '../../types';

export interface TabContextMenuProps {
  tab: DocumentTab;
  position: { x: number; y: number } | null;
  onClose: () => void;
  onCloseTab: (id: string) => void;
  onCloseOtherTabs: (id: string) => void;
  onCloseTabsToRight: (id: string) => void;
}

export const TabContextMenu: React.FC<TabContextMenuProps> = ({
  tab,
  position,
  onClose,
  onCloseTab,
  onCloseOtherTabs,
  onCloseTabsToRight,
}) => {
  if (!position) return null;

  const handleReveal = () => {
    if (tab.path && window.electronAPI?.showItemInFolder) {
      window.electronAPI.showItemInFolder(tab.path);
    }
    onClose();
  };

  const handleCopyPath = () => {
    navigator.clipboard.writeText(tab.path || tab.name);
    onClose();
  };

  return (
    <div
      style={{ top: `${position.y}px`, left: `${position.x}px` }}
      className="fixed z-50 w-48 bg-white dark:bg-[#161a22] border border-neutral-200/90 dark:border-neutral-800 shadow-xl rounded-md py-1 text-xs text-neutral-700 dark:text-neutral-300 select-none animate-fadeIn"
      onMouseLeave={onClose}
    >
      <button
        onClick={() => { onCloseTab(tab.id); onClose(); }}
        className="w-full flex items-center space-x-2 px-3 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
      >
        <X className="w-3.5 h-3.5" />
        <span>Close Tab</span>
      </button>
      <button
        onClick={() => { onCloseOtherTabs(tab.id); onClose(); }}
        className="w-full flex items-center space-x-2 px-3 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
      >
        <XCircle className="w-3.5 h-3.5" />
        <span>Close Other Tabs</span>
      </button>
      <button
        onClick={() => { onCloseTabsToRight(tab.id); onClose(); }}
        className="w-full flex items-center space-x-2 px-3 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
      >
        <ArrowRight className="w-3.5 h-3.5" />
        <span>Close Tabs to Right</span>
      </button>

      <div className="my-1 border-t border-neutral-100 dark:border-neutral-800" />

      {tab.path && (
        <button
          onClick={handleReveal}
          className="w-full flex items-center space-x-2 px-3 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          <span>Reveal in File Explorer</span>
        </button>
      )}
      <button
        onClick={handleCopyPath}
        className="w-full flex items-center space-x-2 px-3 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
      >
        <Copy className="w-3.5 h-3.5" />
        <span>Copy Path</span>
      </button>
    </div>
  );
};
