import React, { useState } from 'react';
import { useViewer } from '../../context/ViewerContext';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { TechnicalCodeEditor } from '../editor/TechnicalCodeEditor';
import { InspectorDock } from '../inspector';
import { TabBar } from '../navigation/TabBar';
import { DocumentPreview } from './DocumentPreview';
import { SplitStudio } from './SplitStudio';

const hasFiles = (e: React.DragEvent) => e.dataTransfer.types.includes('Files');

export const WorkspaceLayout: React.FC = () => {
  const { viewMode, activeTabId, openFiles } = useViewer();
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    if (!hasFiles(e)) return; // dragging text inside the editor
    e.preventDefault();
    setIsDraggingOver(true);
  };
  const handleDrop = (e: React.DragEvent) => {
    setIsDraggingOver(false);
    if (!hasFiles(e)) return;
    e.preventDefault();
    openFiles(Array.from(e.dataTransfer.files));
  };

  return (
    <div
      data-workspace
      onDragOver={handleDragOver}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setIsDraggingOver(false)}
      onDrop={handleDrop}
      className="flex-1 flex overflow-hidden relative print:!overflow-visible print:!h-auto print:!block"
    >
      {isDraggingOver && (
        <div className="absolute inset-0 z-50 bg-panel/80 border-2 border-dashed border-accent flex items-center justify-center pointer-events-none">
          <p className="text-sm font-semibold text-ink">Drop files to open them</p>
        </div>
      )}

      <InspectorDock />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden print:!block print:!overflow-visible">
        <div className="no-print h-8 shrink-0 flex bg-chrome border-b border-edge">
          <TabBar />
        </div>
        <div className="flex-1 flex min-h-0 overflow-hidden print:!block print:!overflow-visible">
          <ErrorBoundary fallbackTitle="This document could not be shown" resetKey={activeTabId + viewMode}>
            {viewMode === 'split' && <SplitStudio />}
            {viewMode === 'source' && <TechnicalCodeEditor />}
            {viewMode === 'continuous' && (
              <div className="w-full h-full overflow-auto p-8 bg-desk print:!p-0 print:!bg-white">
                <DocumentPreview />
              </div>
            )}
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
};
