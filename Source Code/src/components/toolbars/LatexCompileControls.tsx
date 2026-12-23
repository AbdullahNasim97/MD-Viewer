import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import type { StudioToolbarProps } from './StudioToolbar';
import { ToolbarButton } from './ToolbarButton';

const ICON = 'w-3 h-3';

/** The preview is drawn by Lumina, not compiled by TeX, so the wording says "update" */
export const LatexCompileControls: React.FC<StudioToolbarProps> = ({ studio }) => {
  const { settings, updateSettings } = useViewer();
  const { recompile, currentPage, totalPages, goToPage } = studio;
  const isAuto = settings.isAutoCompile !== false;
  const isDraft = Boolean(settings.isDraftMode);

  return (
    <>
      {!isAuto && <ToolbarButton onClick={recompile} title="Update the preview (Ctrl+Enter)">Update</ToolbarButton>}
      <ToolbarButton
        isActive={isAuto}
        onClick={() => updateSettings({ isAutoCompile: !isAuto })}
        title={isAuto ? 'The preview updates while you type' : 'The preview updates only on request'}
      >
        Live
      </ToolbarButton>
      <ToolbarButton
        isActive={isDraft}
        onClick={() => updateSettings({ isDraftMode: !isDraft })}
        title={isDraft ? 'Draft: figures are shown as placeholders' : 'Show placeholders instead of figures'}
      >
        Draft
      </ToolbarButton>
      {totalPages > 1 && (
        <div className="shrink-0 flex items-center">
          <ToolbarButton icon={<ChevronLeft className={ICON} />} disabled={currentPage <= 1} onClick={() => goToPage(currentPage - 1)} title="Previous page" aria-label="Previous page" />
          <span className="text-2xs tabular-nums text-muted">{currentPage}/{totalPages}</span>
          <ToolbarButton icon={<ChevronRight className={ICON} />} disabled={currentPage >= totalPages} onClick={() => goToPage(currentPage + 1)} title="Next page" aria-label="Next page" />
        </div>
      )}
    </>
  );
};
