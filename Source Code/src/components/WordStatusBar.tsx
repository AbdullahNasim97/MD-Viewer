import React from 'react';
import { Eye, Columns, Code2, ZoomIn, ZoomOut, CheckCircle2, Command, FileCode2 } from 'lucide-react';
import { useViewer } from '../context/ViewerContext';
import { isLatexDocument } from '../utils/formatDetector';

export const WordStatusBar: React.FC<{ chordStatusText?: string | null }> = ({ chordStatusText }) => {
  const { activeDocument, viewMode, setViewMode, zoomLevel, setZoomLevel, isAutoSaving, lastAutoSaveTime, setActiveModal } = useViewer();

  const text = activeDocument?.content || '';
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const chars = text.length;
  const totalPages = Math.max(1, Math.ceil(words / 400));

  return (
    <footer className="no-print h-7 border-t border-neutral-200/80 dark:border-[#222732] bg-neutral-100/90 dark:bg-[#12151b] select-none flex items-center justify-between px-3 text-[11px] text-neutral-500 dark:text-neutral-400 z-30 transition-colors">
      <div className="flex items-center space-x-3">
        {chordStatusText ? (
          <div className="flex items-center space-x-1.5 text-blue-600 dark:text-blue-400 font-medium animate-pulse">
            <Command className="w-3.5 h-3.5" />
            <span>{chordStatusText}</span>
          </div>
        ) : (
          <span>Page 1 of {totalPages} • {words.toLocaleString()} words • {chars.toLocaleString()} chars</span>
        )}
      </div>

      <div className="hidden sm:flex items-center space-x-1.5">
        {isAutoSaving ? (
          <span className="text-blue-500 text-[10px] font-medium">Auto-saving...</span>
        ) : activeDocument?.isDirty ? (
          <span className="text-amber-500 text-[10px] font-medium">● Unsaved</span>
        ) : (
          <span className="flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 text-[10px]">
            <CheckCircle2 className="w-3 h-3" />
            <span>{lastAutoSaveTime ? 'Auto-saved' : 'Saved'}</span>
          </span>
        )}
      </div>

      <div className="flex items-center space-x-2">
        <button
          onClick={() => setActiveModal('convert')}
          className="px-1.5 py-0.5 rounded text-[10px] font-medium text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-[#202530] flex items-center space-x-1 cursor-pointer"
          title="Change Language Mode (Ctrl+K M)"
        >
          <FileCode2 className="w-3 h-3 text-blue-500" />
          <span>{isLatexDocument(activeDocument) ? 'LaTeX' : 'Markdown'}</span>
        </button>

        <div className="flex items-center space-x-0.5 border-l border-r border-neutral-300 dark:border-neutral-800 px-2">
          <button onClick={() => setViewMode('split')} className={`p-1 rounded ${viewMode === 'split' ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-bold' : 'hover:bg-neutral-200 dark:hover:bg-neutral-800'}`} title="Split (Ctrl+1)">
            <Columns className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setViewMode('source')} className={`p-1 rounded ${viewMode === 'source' ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-bold' : 'hover:bg-neutral-200 dark:hover:bg-neutral-800'}`} title="Code (Ctrl+2)">
            <Code2 className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setViewMode('continuous')} className={`p-1 rounded ${viewMode === 'continuous' ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-bold' : 'hover:bg-neutral-200 dark:hover:bg-neutral-800'}`} title="Reader (Ctrl+3)">
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center space-x-1.5">
          <button onClick={() => setZoomLevel((z) => Math.max(50, z - 10))} className="hover:text-neutral-900 dark:hover:text-white"><ZoomOut className="w-3 h-3" /></button>
          <span className="w-7 text-center font-mono text-[10px] font-semibold">{zoomLevel}%</span>
          <button onClick={() => setZoomLevel((z) => Math.min(200, z + 10))} className="hover:text-neutral-900 dark:hover:text-white"><ZoomIn className="w-3 h-3" /></button>
        </div>
      </div>
    </footer>
  );
};
