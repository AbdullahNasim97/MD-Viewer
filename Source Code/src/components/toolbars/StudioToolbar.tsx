import React from 'react';
import { ArrowLeft, ArrowRight, Download, Link2, MoveHorizontal, Unlink2 } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import type { useSplitStudio } from '../../hooks/useSplitStudio';
import { LatexCompileControls } from './LatexCompileControls';
import { ToolbarButton } from './ToolbarButton';

export interface StudioToolbarProps {
  studio: ReturnType<typeof useSplitStudio>;
}

const ICON = 'w-3 h-3';

/** Controls above the preview in Split Studio */
export const StudioToolbar: React.FC<StudioToolbarProps> = ({ studio }) => {
  const { exportToPdf } = useViewer();
  const { isLatex, isSyncScroll } = studio;

  return (
    <div className="no-print h-8.5 px-2 flex items-center gap-1 overflow-x-auto scrollbar-none shrink-0 select-none border-b border-neutral-200 dark:border-line bg-white dark:bg-surface">
      {isLatex && <LatexCompileControls studio={studio} />}

      <div className="ml-auto flex items-center gap-1">
        <ToolbarButton icon={<ArrowRight className={ICON} />} onClick={studio.jumpToPreview} title="Show the cursor's line in the preview">
          To preview
        </ToolbarButton>
        <ToolbarButton icon={<ArrowLeft className={ICON} />} onClick={studio.jumpToCode} title="Show the visible preview text in the editor">
          To code
        </ToolbarButton>
        <ToolbarButton
          icon={isSyncScroll ? <Link2 className={ICON} /> : <Unlink2 className={ICON} />}
          isActive={isSyncScroll}
          onClick={studio.toggleSyncScroll}
          title={isSyncScroll ? 'The panes scroll together' : 'The panes scroll separately'}
          aria-label="Scroll the panes together"
        />
        <ToolbarButton icon={<MoveHorizontal className={ICON} />} onClick={studio.fitWidth} title="Fit the page to the pane">
          Fit
        </ToolbarButton>
        <ToolbarButton icon={<Download className={ICON} />} onClick={exportToPdf} title="Export as PDF">
          PDF
        </ToolbarButton>
      </div>
    </div>
  );
};
