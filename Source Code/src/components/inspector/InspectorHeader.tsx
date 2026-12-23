import React from 'react';
import { RightPanelTab } from '../../types';

export interface InspectorHeaderProps {
  activeTab: RightPanelTab;
  onTabChange: (tab: RightPanelTab) => void;
  unresolvedCommentsCount?: number;
}

const TABS: [RightPanelTab, string][] = [['outline', 'Contents'], ['explorer', 'Files'], ['comments', 'Notes']];

export const InspectorHeader: React.FC<InspectorHeaderProps> = ({ activeTab, onTabChange, unresolvedCommentsCount = 0 }) => (
  <div role="tablist" className="h-8 shrink-0 flex items-stretch gap-4 px-3 border-b border-edge">
    {TABS.map(([id, label]) => (
      <button
        key={id}
        role="tab"
        aria-selected={activeTab === id}
        onClick={() => onTabChange(id)}
        className={`text-xs border-b-2 ${activeTab === id ? 'border-accent text-ink font-semibold' : 'border-transparent text-muted hover:text-ink'}`}
      >
        {label}
        {id === 'comments' && unresolvedCommentsCount > 0 && <span className="ml-1 text-muted">({unresolvedCommentsCount})</span>}
      </button>
    ))}
  </div>
);
