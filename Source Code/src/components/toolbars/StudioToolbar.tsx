import React from 'react';
import {
  Columns,
  Link2,
  Unlink2,
  RefreshCw,
  ArrowRight,
  ArrowLeft,
  ZoomIn,
  ZoomOut,
  Download,
  Zap,
  ChevronLeft,
  ChevronRight,
  Archive,
  Code2,
  FileText,
  SlidersHorizontal,
} from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';

export interface StudioToolbarProps {
  isLatex: boolean;
  isRecompiling: boolean;
  onRecompile: () => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onJumpToPreview: () => void;
  onJumpToCode: () => void;
  isSyncScroll: boolean;
  onToggleSyncScroll: () => void;
  onFitWidth: () => void;
}

/**
 * StudioToolbar
 * Isolated control toolbar for the split-pane preview studio (Recompile, Auto, Draft,
 * Page nav, SyncTeX, Zoom presets, and Export actions).
 */
export const StudioToolbar: React.FC<StudioToolbarProps> = ({
  isLatex,
  isRecompiling,
  onRecompile,
  currentPage,
  totalPages,
  onPageChange,
  onJumpToPreview,
  onJumpToCode,
  isSyncScroll,
  onToggleSyncScroll,
  onFitWidth,
}) => {
  const {
    zoomLevel,
    setZoomLevel,
    exportToPdf,
    settings,
    updateSettings,
    setViewMode,
    downloadProjectZip,
    setActiveModal,
  } = useViewer();

  const isAutoCompile = settings.isAutoCompile !== false;
  const isDraftMode = !!settings.isDraftMode;

  return (
    <div className="no-print print:hidden h-9 border-b border-gray-200 dark:border-[#222734] bg-white dark:bg-[#14171d] px-3 flex items-center justify-between text-xs text-gray-600 dark:text-gray-400 shrink-0 select-none gap-2">
      {/* Left: Recompile, Auto-compile, Draft & Settings */}
      <div className="flex items-center space-x-1.5">
        <button
          onClick={onRecompile}
          disabled={isRecompiling}
          className="flex items-center space-x-1 px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-semibold transition-all shadow-xs active:scale-95 disabled:opacity-50"
          title="Recompile Document (Ctrl+Enter / ?Enter)"
        >
          <RefreshCw className={`w-3 h-3 ${isRecompiling ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{isRecompiling ? 'Compiling...' : 'Recompile'}</span>
        </button>

        {/* Auto-Compile Toggle */}
        <button
          onClick={() => updateSettings({ isAutoCompile: !isAutoCompile })}
          className={`px-1.5 py-1 rounded text-[10px] font-semibold transition-colors border ${
            isAutoCompile
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
              : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800'
          }`}
          title={
            isAutoCompile
              ? 'Auto-compile is ON (Compiles automatically on typing)'
              : 'Auto-compile is OFF (Click Recompile or Ctrl+Enter to update)'
          }
        >
          Auto: {isAutoCompile ? 'ON' : 'OFF'}
        </button>

        {/* Draft Mode Toggle */}
        {isLatex && (
          <button
            onClick={() => updateSettings({ isDraftMode: !isDraftMode })}
            className={`flex items-center space-x-1 px-1.5 py-1 rounded text-[10px] font-semibold transition-colors border ${
              isDraftMode
                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                : 'text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-[#20242e]'
            }`}
            title={
              isDraftMode
                ? 'Draft Mode is ON (Renders fast placeholders for images)'
                : 'Draft Mode is OFF (Full compilation)'
            }
          >
            <Zap className="w-3 h-3 text-amber-500" />
            <span className="hidden md:inline">Draft</span>
          </button>
        )}

        {/* Project Settings Trigger */}
        <button
          onClick={() => setActiveModal('projectSettings')}
          className="p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded border border-transparent hover:border-gray-300 dark:hover:border-gray-700 transition-colors"
          title="Overleaf Compiler & Project Settings"
        >
          <SlidersHorizontal className="w-3 h-3" />
        </button>
      </div>

      {/* Center: Layout Toggles, Page Navigation & SyncTeX */}
      <div className="flex items-center space-x-2">
        {/* Split Layout Switcher Icons */}
        <div className="flex items-center border border-gray-300 dark:border-gray-700 rounded overflow-hidden">
          <button
            onClick={() => setViewMode('source')}
            className="px-1.5 py-0.5 hover:bg-gray-100 dark:hover:bg-gray-800 text-[10px] transition-colors"
            title="Code Editor Only"
          >
            <Code2 className="w-3 h-3 inline" />
          </button>
          <button
            onClick={() => setViewMode('split')}
            className="px-1.5 py-0.5 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-semibold border-x border-gray-300 dark:border-gray-700 text-[10px] transition-colors"
            title="Split Side-by-Side"
          >
            <Columns className="w-3 h-3 inline" />
          </button>
          <button
            onClick={() => setViewMode('continuous')}
            className="px-1.5 py-0.5 hover:bg-gray-100 dark:hover:bg-gray-800 text-[10px] transition-colors"
            title="Preview Only"
          >
            <FileText className="w-3 h-3 inline" />
          </button>
        </div>

        {/* Page Navigation Controls */}
        {isLatex && totalPages > 1 && (
          <div className="flex items-center border border-gray-300 dark:border-gray-700 rounded overflow-hidden">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-1 py-0.5 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors"
              title="Previous Page"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
            <span className="px-1.5 py-0.5 text-[10px] font-mono border-x border-gray-300 dark:border-gray-700 select-none">
              {currentPage}/{totalPages}
            </span>
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="px-1 py-0.5 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors"
              title="Next Page"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* SyncTeX Bidirectional Navigation Arrows */}
        <div className="flex items-center space-x-1">
          <button
            onClick={onJumpToPreview}
            className="flex items-center space-x-1 px-1.5 py-0.5 rounded border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-[#20242e] text-[10px] text-gray-700 dark:text-gray-300 transition-colors"
            title="SyncTeX: Jump Preview to current cursor line in editor"
          >
            <span className="hidden xl:inline">To Preview</span>
            <ArrowRight className="w-3 h-3 text-blue-600 dark:text-blue-400" />
          </button>

          <button
            onClick={onJumpToCode}
            className="flex items-center space-x-1 px-1.5 py-0.5 rounded border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-[#20242e] text-[10px] text-gray-700 dark:text-gray-300 transition-colors"
            title="SyncTeX: Jump Code Editor to visible preview position"
          >
            <ArrowLeft className="w-3 h-3 text-blue-600 dark:text-blue-400" />
            <span className="hidden xl:inline">To Code</span>
          </button>
        </div>
      </div>

      {/* Right: Sync Scroll, Zoom Controls, Source ZIP & PDF Export */}
      <div className="flex items-center space-x-1.5 text-[11px] text-gray-500 dark:text-gray-400">
        {/* Sync Scroll Toggle */}
        <button
          onClick={onToggleSyncScroll}
          className={`flex items-center space-x-1 px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors border ${
            isSyncScroll
              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
              : 'text-gray-600 dark:text-gray-400 border-transparent hover:bg-gray-100 dark:hover:bg-[#20242e]'
          }`}
          title={
            isSyncScroll
              ? 'Linked scroll is ON (Click for Overleaf-style independent scroll)'
              : 'Independent scroll is ON (Overleaf default - Click to link)'
          }
        >
          {isSyncScroll ? (
            <Link2 className="w-3 h-3 stroke-[1.75]" />
          ) : (
            <Unlink2 className="w-3 h-3 stroke-[1.75]" />
          )}
        </button>

        {/* Zoom Control Group */}
        <div className="flex items-center border border-gray-300 dark:border-gray-700 rounded overflow-hidden">
          <button
            onClick={() => setZoomLevel(Math.max(zoomLevel - 10, 50))}
            className="px-1.5 py-0.5 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-3 h-3" />
          </button>
          <button
            onClick={() => setZoomLevel(100)}
            className="px-1.5 py-0.5 font-mono text-[10px] hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 border-x border-gray-300 dark:border-gray-700 transition-colors"
            title="Reset Zoom (100%)"
          >
            {zoomLevel}%
          </button>
          <button
            onClick={() => setZoomLevel(Math.min(zoomLevel + 10, 200))}
            className="px-1.5 py-0.5 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-3 h-3" />
          </button>
          <button
            onClick={onFitWidth}
            className="px-1.5 py-0.5 border-l border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-[10px] text-gray-600 dark:text-gray-300 transition-colors"
            title="Fit to Viewport Width"
          >
            Fit
          </button>
        </div>

        {/* Download Project Source ZIP Button */}
        <button
          onClick={downloadProjectZip}
          className="flex items-center space-x-1 px-2 py-0.5 rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-[10px] text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-700 transition-colors"
          title="Download Full Project Source Archive (.ZIP)"
        >
          <Archive className="w-3 h-3 text-purple-500" />
          <span className="hidden sm:inline">ZIP</span>
        </button>

        {/* PDF Export Button */}
        <button
          onClick={exportToPdf}
          className="flex items-center space-x-1 px-2 py-0.5 rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-[10px] text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-700 transition-colors"
          title="Export Publication PDF"
        >
          <Download className="w-3 h-3 text-red-500" />
          <span>PDF</span>
        </button>
      </div>
    </div>
  );
};
