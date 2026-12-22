import React from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import type { StudioToolbarProps } from './StudioToolbar';
import { ToolbarButton } from './ToolbarButton';

const ICON = 'w-3 h-3';

export const LatexCompileControls: React.FC<StudioToolbarProps> = ({ studio }) => {
  const { settings, updateSettings, setActiveModal } = useViewer();
  const { isRecompiling, recompile, currentPage, totalPages, goToPage } = studio;
  const isAuto = settings.isAutoCompile !== false;
  const isDraft = Boolean(settings.isDraftMode);

  return (
    <>
      <button
        onClick={recompile}
        title="Recompile the preview (Ctrl+Enter)"
        className="shrink-0 h-6 px-2 inline-flex items-center gap-1 rounded text-2xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800"
      >
        <RefreshCw className={`${ICON} ${isRecompiling ? 'animate-spin' : ''}`} />
        Recompile
      </button>
      <ToolbarButton
        isActive={isAuto}
        onClick={() => updateSettings({ isAutoCompile: !isAuto })}
        title={isAuto ? 'The preview updates while you type' : 'The preview updates when you recompile'}
      >
        Auto
      </ToolbarButton>
      <ToolbarButton
        isActive={isDraft}
        onClick={() => updateSettings({ isDraftMode: !isDraft })}
        title={isDraft ? 'Draft: images are shown as placeholders' : 'Show placeholders instead of images'}
      >
        Draft
      </ToolbarButton>
      <ToolbarButton
        icon={<SlidersHorizontal className={ICON} />}
        onClick={() => setActiveModal('projectSettings')}
        title="LaTeX project settings"
        aria-label="LaTeX project settings"
      />
      {totalPages > 1 && (
        <div className="shrink-0 flex items-center">
          <ToolbarButton icon={<ChevronLeft className={ICON} />} disabled={currentPage <= 1} onClick={() => goToPage(currentPage - 1)} title="Previous page" aria-label="Previous page" />
          <span className="text-2xs font-mono text-muted">{currentPage}/{totalPages}</span>
          <ToolbarButton icon={<ChevronRight className={ICON} />} disabled={currentPage >= totalPages} onClick={() => goToPage(currentPage + 1)} title="Next page" aria-label="Next page" />
        </div>
      )}
    </>
  );
};
