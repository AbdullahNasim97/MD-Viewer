import React, { useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { isLatexDocument } from '../../utils/formatDetector';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { SplitStudio } from '../SplitStudio';
import { TechnicalCodeEditor } from '../TechnicalCodeEditor';
import { LatexRenderer } from '../LatexRenderer';
import { MarkdownRenderer } from '../MarkdownRenderer';
import { InspectorDock } from '../inspector';

export const WorkspaceLayout: React.FC = () => {
  const { viewMode, activeDocument, openDocument } = useViewer();
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      Array.from(files).forEach((file) => {
        const filePath = (file as any).path;
        const reader = new FileReader();
        reader.onload = (event) => {
          openDocument({
            name: file.name,
            path: filePath,
            content: (event.target?.result as string) || '',
          });
        };
        reader.readAsText(file);
      });
    }
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingOver(true); }}
      onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingOver(false); }}
      onDrop={handleDrop}
      className="flex-1 flex overflow-hidden relative print:!overflow-visible print:!h-auto print:!block"
    >
      {isDraggingOver && (
        <div className="absolute inset-0 z-50 bg-black/20 dark:bg-white/5 backdrop-blur-xs border-2 border-dashed border-blue-500 flex flex-col items-center justify-center pointer-events-none select-none animate-fadeIn">
          <UploadCloud className="w-12 h-12 text-blue-500 animate-bounce mb-2" />
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">Drop document file here to open</h3>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        <ErrorBoundary fallbackTitle="Workspace Canvas Error">
          {viewMode === 'split' && <SplitStudio />}
          {viewMode === 'source' && <TechnicalCodeEditor />}
          {viewMode === 'continuous' && (
            <div className="w-full h-full overflow-auto p-8 flex justify-center bg-neutral-100 dark:bg-[#0d0f13] print:!p-0 print:!bg-white print:!overflow-visible print:!h-auto print:!block">
              <div className="w-fit h-fit mx-auto print:!max-w-none print:!w-full">
                {isLatexDocument(activeDocument) ? (
                  <LatexRenderer content={activeDocument?.content || ''} />
                ) : (
                  <div className="w-[816px] min-w-[816px] bg-white dark:bg-[#161922] shadow-lg p-10 print:!p-0 print:!shadow-none print:!border-none print:!w-full border border-neutral-200/80 dark:border-neutral-800">
                    <MarkdownRenderer />
                  </div>
                )}
              </div>
            </div>
          )}
        </ErrorBoundary>
      </div>

      <InspectorDock />
    </div>
  );
};
