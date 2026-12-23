import React from 'react';
import { useSplitStudio } from '../../hooks';
import { StudioToolbar } from '../toolbars/StudioToolbar';
import { TechnicalCodeEditor } from '../editor/TechnicalCodeEditor';
import { DocumentPreview } from './DocumentPreview';

/** Editor and live preview side by side */
export const SplitStudio: React.FC = () => {
  const studio = useSplitStudio();
  const { splitRatio, isDragging } = studio;

  return (
    <div ref={studio.containerRef} className={`flex-1 flex w-full h-full overflow-hidden relative ${isDragging ? 'cursor-col-resize select-none' : ''}`}>
      <div style={{ width: `${splitRatio}%` }} className="h-full overflow-hidden flex flex-col min-w-[200px] no-print">
        <TechnicalCodeEditor onScroll={studio.handleEditorScroll} />
      </div>

      <div
        onMouseDown={studio.startDragging}
        onDoubleClick={studio.resetSplitRatio}
        title="Drag to resize, double-click to reset"
        className={`group w-1 h-full cursor-col-resize z-20 flex items-center justify-center shrink-0 no-print hover:bg-accent/60 ${
          isDragging ? 'bg-accent' : 'bg-edge'
        }`}
      ></div>

      <div style={{ width: `${100 - splitRatio}%` }} className="h-full overflow-hidden flex flex-col min-w-[200px] print:!w-full">
        <StudioToolbar studio={studio} />
        <div ref={studio.previewScrollRef} onScroll={studio.handlePreviewScroll} className="flex-1 overflow-auto p-6 bg-desk print:!p-0 print:!bg-white">
          <DocumentPreview content={studio.compiledContent} />
        </div>
      </div>
    </div>
  );
};
