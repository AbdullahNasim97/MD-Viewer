import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { DocumentTab } from '../../types';
import { TabItem } from './TabItem';
import { TabContextMenu } from './TabContextMenu';

export const TabBar: React.FC = () => {
  const {
    tabs,
    activeTabId,
    setActiveTabId,
    closeTab,
    closeOtherTabs,
    closeTabsToRight,
    createNewDocument,
  } = useViewer();

  const [contextTab, setContextTab] = useState<DocumentTab | null>(null);
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);

  const handleContextMenu = (e: React.MouseEvent, tab: DocumentTab) => {
    e.preventDefault();
    e.stopPropagation();
    setContextTab(tab);
    setMenuPos({ x: e.clientX, y: e.clientY });
  };

  return (
    <div
      role="tablist"
      onWheel={(e) => (e.currentTarget.scrollLeft += e.deltaY)}
      className="flex items-center space-x-0.5 overflow-x-auto scrollbar-none flex-1 min-w-0 no-drag h-full"
    >
      {tabs.map((tab) => (
        <TabItem
          key={tab.id}
          tab={tab}
          isActive={tab.id === activeTabId}
          onSelect={() => setActiveTabId(tab.id)}
          onClose={(e) => {
            e.stopPropagation();
            closeTab(tab.id);
          }}
          onContextMenu={(e) => handleContextMenu(e, tab)}
        />
      ))}

      {/* New Tab Button */}
      <button
        onClick={createNewDocument}
        className="p-1.5 rounded hover:bg-neutral-200/70 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors shrink-0 ml-1 cursor-pointer"
        title="New Document (Ctrl+N)"
      >
        <Plus className="w-3.5 h-3.5 stroke-[2]" />
      </button>

      {/* Right Click Context Menu */}
      {contextTab && (
        <TabContextMenu
          tab={contextTab}
          position={menuPos}
          onClose={() => setContextTab(null)}
          onCloseTab={closeTab}
          onCloseOtherTabs={closeOtherTabs}
          onCloseTabsToRight={closeTabsToRight}
        />
      )}
    </div>
  );
};
