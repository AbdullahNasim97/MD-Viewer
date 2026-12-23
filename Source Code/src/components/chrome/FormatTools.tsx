import React, { useState } from 'react';
import { Highlighter } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { useFormattingActions } from '../../hooks/useFormattingActions';
import { ActiveModalType } from '../../types';
import { ButtonGroup, ToolbarDivider } from '../editor/action-bar/ButtonGroup';
import { ColorSwatches } from '../editor/action-bar/ColorSwatches';
import { BLOCK_BUTTONS, INLINE_BUTTONS, LIST_BUTTONS } from '../editor/action-bar/formatButtons';
import { IconButton } from '../ui/IconButton';
import { ToolbarButton } from '../toolbars/ToolbarButton';

/** The things a paper is made of, named in words */
const INSERTS: [ActiveModalType, string][] = [
  ['reference', 'Citation'],
  ['math', 'Equation'],
  ['table', 'Table'],
  ['image', 'Figure'],
  ['link', 'Link'],
];

export const FormatTools: React.FC = () => {
  const { setActiveModal } = useViewer();
  const { isLatex, applyInline, applyBlock, applyList, applyHighlight } = useFormattingActions();
  const [isPickingColor, setIsPickingColor] = useState(false);

  return (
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
      <ToolbarDivider />
      {INSERTS.map(([modal, label]) => (
        <ToolbarButton key={label} title={`Insert ${label.toLowerCase()}`} onMouseDown={(e) => e.preventDefault()} onClick={() => setActiveModal(modal)}>
          {label}
        </ToolbarButton>
      ))}
    </div>
  );
};
