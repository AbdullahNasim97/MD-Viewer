import React from 'react';
import type { useSplitStudio } from '../../hooks/useSplitStudio';
import { PaneHeader } from '../chrome/PaneHeader';
import { LatexCompileControls } from './LatexCompileControls';
import { ToolbarButton } from './ToolbarButton';

export interface StudioToolbarProps {
  studio: ReturnType<typeof useSplitStudio>;
}

/** Header of the preview pane */
export const StudioToolbar: React.FC<StudioToolbarProps> = ({ studio }) => {
  const { isLatex, isSyncScroll } = studio;

  return (
    <PaneHeader title="Preview">
      {isLatex && <LatexCompileControls studio={studio} />}
      <ToolbarButton onClick={studio.jumpToPreview} title="Show the cursor's line in the preview">Find cursor</ToolbarButton>
      <ToolbarButton onClick={studio.jumpToCode} title="Show the visible preview text in the source">Find in source</ToolbarButton>
      <ToolbarButton
        isActive={isSyncScroll}
        onClick={studio.toggleSyncScroll}
        title={isSyncScroll ? 'The panes scroll together' : 'The panes scroll separately'}
      >
        Sync scroll
      </ToolbarButton>
      <ToolbarButton onClick={studio.fitWidth} title="Fit the page to the pane">Fit width</ToolbarButton>
    </PaneHeader>
  );
};
