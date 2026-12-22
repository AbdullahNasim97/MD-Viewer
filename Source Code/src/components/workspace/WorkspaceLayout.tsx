import React, { useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { TechnicalCodeEditor } from '../editor/TechnicalCodeEditor';
import { InspectorDock } from '../inspector';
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
        <div className="absolute inset-0 z-50 bg-black/20 dark:bg-white/5 backdrop-blur-xs border-2 border-dashed border-blue-500 flex flex-col items-center justify-center pointer-events-none">
          <UploadCloud className="w-12 h-12 text-blue-500 mb-2" />
          <p className="text-sm font-semibold text-neutral-900 dark:text-white">Drop to open</p>
        </div>
      )}

      <div className="flex-1 flex min-w-0 overflow-hidden">
        <ErrorBoundary fallbackTitle="This document could not be shown" resetKey={activeTabId + viewMode}>
          {viewMode === 'split' && <SplitStudio />}
          {viewMode === 'source' && <TechnicalCodeEditor />}
          {viewMode === 'continuous' && (
            <div className="w-full h-full overflow-auto p-8 bg-neutral-100 dark:bg-canvas print:!p-0 print:!bg-white">
              <DocumentPreview />
            </div>
          )}
        </ErrorBoundary>
      </div>

      <InspectorDock />
    </div>
  );
};
