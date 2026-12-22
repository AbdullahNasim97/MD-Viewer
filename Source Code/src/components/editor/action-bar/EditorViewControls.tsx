import React from 'react';
import { Minus, Omega, Package, Plus, WrapText } from 'lucide-react';
import { useViewer } from '../../../context/ViewerContext';
import { IconButton } from '../../ui/IconButton';
import { ToolbarDivider } from './ButtonGroup';

const FONT_SIZES = ['sm', 'default', 'lg', 'xl'] as const;
const FONT_LABELS = ['S', 'M', 'L', 'XL'];

interface EditorViewControlsProps {
  isLatex: boolean;
  isPaletteOpen: boolean;
  onTogglePalette: () => void;
}

export const EditorViewControls: React.FC<EditorViewControlsProps> = ({ isLatex, isPaletteOpen, onTogglePalette }) => {
  const { settings, updateSettings, setActiveModal } = useViewer();
  const fontIndex = Math.max(0, FONT_SIZES.indexOf(settings.editorFontSize ?? 'default'));
  const setFont = (index: number) => updateSettings({ editorFontSize: FONT_SIZES[index] });

  return (
    <div className="flex items-center shrink-0 pl-1">
      {isLatex && (
        <IconButton size="xs" icon={<Package className="w-3.5 h-3.5" />} onClick={() => setActiveModal('packages')} tooltip="LaTeX packages" />
      )}
      <IconButton size="xs" isActive={isPaletteOpen} icon={<Omega className="w-3.5 h-3.5" />} onClick={onTogglePalette} tooltip="Symbols" />
      <IconButton
        size="xs"
        isActive={settings.wordWrap}
        icon={<WrapText className="w-3.5 h-3.5" />}
        onClick={() => updateSettings({ wordWrap: !settings.wordWrap })}
        tooltip="Word wrap (Alt+Z)"
      />
      <ToolbarDivider />
      <IconButton size="xs" icon={<Minus className="w-3 h-3" />} disabled={fontIndex === 0} onClick={() => setFont(fontIndex - 1)} tooltip="Smaller editor text" />
      <span className="w-5 text-center text-2xs font-mono text-muted">{FONT_LABELS[fontIndex]}</span>
      <IconButton size="xs" icon={<Plus className="w-3 h-3" />} disabled={fontIndex === FONT_SIZES.length - 1} onClick={() => setFont(fontIndex + 1)} tooltip="Larger editor text" />
    </div>
  );
};
