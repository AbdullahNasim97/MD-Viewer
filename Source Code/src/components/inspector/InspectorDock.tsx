import React from 'react';
import { useViewer } from '../../context/ViewerContext';
import { InspectorHeader } from './InspectorHeader';
import { OutlineNavigator } from './OutlineNavigator';
import { ProjectExplorer } from './ProjectExplorer';
import { CommentsPanel } from '../comments/CommentsPanel';

/** The sidebar, on the left as a table of contents is */
export const InspectorDock: React.FC = () => {
  const { isRightPanelOpen, rightPanelTab, setRightPanelTab, activeFileComments } = useViewer();

  if (!isRightPanelOpen) return null;

  return (
    <aside className="no-print w-60 h-full border-r border-edge bg-chrome flex flex-col shrink-0 select-none z-20">
      <InspectorHeader
        activeTab={rightPanelTab}
        onTabChange={setRightPanelTab}
        unresolvedCommentsCount={activeFileComments.filter((c) => !c.resolved).length}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        {rightPanelTab === 'outline' && <OutlineNavigator />}
        {rightPanelTab === 'explorer' && <ProjectExplorer />}
        {rightPanelTab === 'comments' && <CommentsPanel />}
      </div>
    </aside>
  );
};
