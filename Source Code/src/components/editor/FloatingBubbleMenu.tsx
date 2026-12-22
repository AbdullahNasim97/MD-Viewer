import React, { useState } from 'react';
import { Highlighter, Link } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { useFloatingBubblePosition } from '../../hooks/useFloatingBubblePosition';
import { useFormattingActions } from '../../hooks/useFormattingActions';
import { IconButton } from '../ui/IconButton';
import { ButtonGroup, ToolbarDivider } from './action-bar/ButtonGroup';
import { ColorSwatches } from './action-bar/ColorSwatches';
import { BLOCK_BUTTONS, INLINE_BUTTONS } from './action-bar/formatButtons';

const HEADINGS_AND_QUOTE = BLOCK_BUTTONS.filter((b) => b.value !== 3);

/** Formatting shown next to selected text in the source editor */
export const FloatingBubbleMenu: React.FC<{ textareaRef: React.RefObject<HTMLTextAreaElement> }> = ({ textareaRef }) => {
  const { setActiveModal } = useViewer();
  const { isLatex, applyInline, applyBlock, applyHighlight } = useFormattingActions();
  const { position, clearPosition } = useFloatingBubblePosition(textareaRef);
  const [isPickingColor, setIsPickingColor] = useState(false);

  if (!position) return null;

  return (
    <div
      style={position}
      // Pressing a button must not take the selection away from the editor
      onMouseDown={(e) => e.preventDefault()}
      className="no-print fixed z-40 flex items-center p-1 rounded-md shadow-xl animate-scaleUp select-none bg-white dark:bg-raised border border-neutral-300 dark:border-line"
    >
      {isPickingColor ? (
        <div className="flex items-center gap-1.5 px-1 h-6">
          <ColorSwatches
            onSelect={(color) => {
              applyHighlight(color);
              setIsPickingColor(false);
              clearPosition();
            }}
          />
        </div>
      ) : (
        <>
          <ButtonGroup buttons={INLINE_BUTTONS} isLatex={isLatex} onSelect={applyInline} />
          <ToolbarDivider />
          <ButtonGroup buttons={HEADINGS_AND_QUOTE} isLatex={isLatex} onSelect={applyBlock} />
          <ToolbarDivider />
          <IconButton size="xs" icon={<Link className="w-3.5 h-3.5" />} onClick={() => setActiveModal('link')} tooltip="Insert link" />
          <IconButton size="xs" icon={<Highlighter className="w-3.5 h-3.5" />} onClick={() => setIsPickingColor(true)} tooltip="Highlight" />
        </>
      )}
    </div>
  );
};
