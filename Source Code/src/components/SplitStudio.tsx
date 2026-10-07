import React from 'react';
import { useViewer } from '../context/ViewerContext';
import { TechnicalCodeEditor } from './TechnicalCodeEditor';
import { MarkdownRenderer } from './MarkdownRenderer';
import { LatexRenderer } from './LatexRenderer';
import { StudioToolbar } from './toolbars';
import { isLatexDocument } from '../utils/formatDetector';
import { useSplitStudio } from '../hooks';

export const SplitStudio: React.FC = () => {
  const { activeDocument, zoomLevel, setZoomLevel, editorTextareaRef, settings } = useViewer();
  const isLatex = isLatexDocument(activeDocument);

  const {
    splitRatio, resetSplitRatio, isDragging, handleMouseDown, isSyncScroll, toggleSyncScroll,
    handleEditorScroll, handlePreviewScroll, jumpToPreviewAtCursor, jumpToCodeFromPreview,
    currentPage, totalPages, handlePageChange, fitWidth, debouncedContent, isRecompiling,
    handleRecompile, isDraftMode, containerRef, previewScrollRef,
  } = useSplitStudio({ activeDocument, editorTextareaRef, settings, setZoomLevel });

  const zoomStyle = { transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' };

  return (
    <div ref={containerRef} className={`flex-1 flex w-full h-full overflow-hidden select-none relative ${isDragging ? 'cursor-col-resize select-none' : ''}`}>
      <div style={{ width: `${splitRatio}%` }} className="h-full overflow-hidden flex flex-col min-w-[200px] no-print">
        <TechnicalCodeEditor onScroll={handleEditorScroll} />
      </div>

      <div
        onMouseDown={handleMouseDown}
        onDoubleClick={resetSplitRatio}
        className={`group relative w-1.5 h-full bg-neutral-200/80 dark:bg-[#181b22] hover:bg-neutral-400 cursor-col-resize z-20 flex items-center justify-center shrink-0 no-print ${isDragging ? 'bg-neutral-500' : ''}`}
        title="Resize panes (double-click to reset 50/50)"
      >
        <div className="w-0.5 h-8 bg-neutral-400 dark:bg-neutral-600 rounded-full group-hover:h-12 transition-all" />
      </div>

      <div style={{ width: `${100 - splitRatio}%` }} className="h-full overflow-hidden flex flex-col bg-neutral-100/70 dark:bg-[#0e1015] min-w-[200px]">
        <StudioToolbar
          isLatex={isLatex}
          isRecompiling={isRecompiling}
          onRecompile={handleRecompile}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          onJumpToPreview={jumpToPreviewAtCursor}
          onJumpToCode={jumpToCodeFromPreview}
          isSyncScroll={isSyncScroll}
          onToggleSyncScroll={toggleSyncScroll}
          onFitWidth={fitWidth}
        />
        <div ref={previewScrollRef} onScroll={handlePreviewScroll} className="flex-1 overflow-auto p-6 flex justify-center bg-neutral-200/60 dark:bg-[#0a0c10]">
          <div style={zoomStyle} className="w-fit h-fit min-w-fit mx-auto">
            {isLatex ? (
              <LatexRenderer content={debouncedContent} draftMode={isDraftMode} />
            ) : (
              <div className="w-[816px] min-w-[816px] bg-white dark:bg-[#161922] border border-neutral-200/90 dark:border-neutral-800 shadow-lg p-10 rendered-document-sheet">
                <MarkdownRenderer content={debouncedContent} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
