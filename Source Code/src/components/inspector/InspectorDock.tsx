import React from 'react';
import { useViewer } from '../../context/ViewerContext';
import { InspectorHeader } from './InspectorHeader';
import { OutlineNavigator } from './OutlineNavigator';
import { ProjectExplorer } from './ProjectExplorer';
import { CommentsPanel } from '../CommentsPanel';
import { InspectorStatsFooter } from './InspectorStatsFooter';

export const InspectorDock: React.FC = () => {
  const {
    isRightPanelOpen,
    setIsRightPanelOpen,
    rightPanelTab,
    setRightPanelTab,
    activeFileComments,
  } = useViewer();

  if (!isRightPanelOpen) return null;

  const unresolvedComments = activeFileComments.filter((c) => !c.resolved).length;

  return (
    <aside className="no-print w-72 h-full border-l border-neutral-200/80 dark:border-[#222732] bg-white dark:bg-[#12151b] flex flex-col shrink-0 select-none z-20 shadow-xs animate-fadeIn">
      <InspectorHeader
        activeTab={rightPanelTab}
        onTabChange={setRightPanelTab}
        onClose={() => setIsRightPanelOpen(false)}
        unresolvedCommentsCount={unresolvedComments}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {rightPanelTab === 'outline' && <OutlineNavigator />}
        {rightPanelTab === 'explorer' && <ProjectExplorer />}
        {rightPanelTab === ('comments' as any) && (
          <div className="flex-1 overflow-y-auto">
            <CommentsPanel />
          </div>
        )}
      </div>

      <InspectorStatsFooter />
    </aside>
  );
};
