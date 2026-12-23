import React from 'react';
import { useViewer } from '../../context/ViewerContext';
import { ViewMode } from '../../types';

const VIEWS: { id: ViewMode; label: string; keys: string }[] = [
  { id: 'source', label: 'Source', keys: 'Ctrl+2' },
  { id: 'split', label: 'Split', keys: 'Ctrl+1' },
  { id: 'continuous', label: 'Preview', keys: 'Ctrl+3' },
];

export const ViewSwitch: React.FC = () => {
  const { viewMode, setViewMode } = useViewer();
  return (
    <div role="group" aria-label="View" className="flex shrink-0 rounded-xs border border-edge overflow-hidden">
      {VIEWS.map((view) => (
        <button
          key={view.id}
          aria-pressed={viewMode === view.id}
          onClick={() => setViewMode(view.id)}
          title={`${view.label} view (${view.keys})`}
          className={`px-3 h-6 text-xs border-r last:border-r-0 border-edge transition-colors ${
            viewMode === view.id ? 'bg-accent text-panel font-semibold' : 'bg-panel text-ink hover:bg-edge/50'
          }`}
        >
          {view.label}
        </button>
      ))}
    </div>
  );
};
