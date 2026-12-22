import React, { useState } from 'react';
import { Highlighter } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { useFormattingActions } from '../../hooks/useFormattingActions';
import { IconButton } from '../ui/IconButton';
import { ButtonGroup, ToolbarDivider } from './action-bar/ButtonGroup';
import { ColorSwatches } from './action-bar/ColorSwatches';
import { EditorViewControls } from './action-bar/EditorViewControls';
import { BLOCK_BUTTONS, INLINE_BUTTONS, INSERT_BUTTONS, LIST_BUTTONS } from './action-bar/formatButtons';

export interface EditorActionBarProps {
  isPaletteOpen: boolean;
  onTogglePalette: () => void;
}

export const EditorActionBar: React.FC<EditorActionBarProps> = ({ isPaletteOpen, onTogglePalette }) => {
  const { setActiveModal } = useViewer();
  const { isLatex, applyInline, applyBlock, applyList, applyHighlight } = useFormattingActions();
  const [isPickingColor, setIsPickingColor] = useState(false);

  return (
    <div className="no-print h-8.5 px-2 flex items-center justify-between shrink-0 select-none border-b border-neutral-200 dark:border-line bg-white dark:bg-surface">
      <div className="flex items-center min-w-0 overflow-x-auto scrollbar-none">
        <ButtonGroup buttons={BLOCK_BUTTONS} isLatex={isLatex} onSelect={applyBlock} />
        <ToolbarDivider />
        <ButtonGroup buttons={INLINE_BUTTONS} isLatex={isLatex} onSelect={applyInline} />
        <IconButton
          size="xs"
          isActive={isPickingColor}
          icon={<Highlighter className="w-3.5 h-3.5" />}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setIsPickingColor(!isPickingColor)}
          tooltip="Highlight"
        />
        {isPickingColor && (
          <div className="flex items-center gap-1 px-1">
            <ColorSwatches
              onSelect={(color) => {
                applyHighlight(color);
                setIsPickingColor(false);
              }}
            />
          </div>
        )}
        <ToolbarDivider />
        <ButtonGroup buttons={LIST_BUTTONS} isLatex={isLatex} onSelect={applyList} />
        <ButtonGroup buttons={INSERT_BUTTONS} isLatex={isLatex} onSelect={setActiveModal} />
      </div>
      <EditorViewControls isLatex={isLatex} isPaletteOpen={isPaletteOpen} onTogglePalette={onTogglePalette} />
    </div>
  );
};
