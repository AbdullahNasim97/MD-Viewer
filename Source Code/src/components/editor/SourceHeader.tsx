import React from 'react';
import { useViewer } from '../../context/ViewerContext';
import { PaneHeader } from '../chrome/PaneHeader';
import { ToolbarButton } from '../toolbars/ToolbarButton';

const FONT_SIZES = ['sm', 'default', 'lg', 'xl'] as const;

interface SourceHeaderProps {
  isLatex: boolean;
  isPaletteOpen: boolean;
  onTogglePalette: () => void;
}

export const SourceHeader: React.FC<SourceHeaderProps> = ({ isLatex, isPaletteOpen, onTogglePalette }) => {
  const { settings, updateSettings, setActiveModal } = useViewer();
  const index = Math.max(0, FONT_SIZES.indexOf(settings.editorFontSize ?? 'default'));
  const setFont = (next: number) => updateSettings({ editorFontSize: FONT_SIZES[next] });

  return (
    <PaneHeader title="Source" detail={isLatex ? 'LaTeX' : 'Markdown'}>
      {isLatex && <ToolbarButton onClick={() => setActiveModal('packages')} title="LaTeX packages">Packages</ToolbarButton>}
      <ToolbarButton isActive={isPaletteOpen} onClick={onTogglePalette} title="Symbol palette">Symbols</ToolbarButton>
      <ToolbarButton disabled={index === 0} onClick={() => setFont(index - 1)} title="Smaller source text">A−</ToolbarButton>
      <ToolbarButton disabled={index === FONT_SIZES.length - 1} onClick={() => setFont(index + 1)} title="Larger source text">A+</ToolbarButton>
    </PaneHeader>
  );
};
