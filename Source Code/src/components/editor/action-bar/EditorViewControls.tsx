import React from 'react';
import { WrapText, Package, Sigma, Minus, Plus } from 'lucide-react';
import { IconButton } from '../../ui/IconButton';

export interface EditorViewControlsProps {
  isLatex: boolean;
  wordWrap: boolean;
  onToggleWordWrap: () => void;
  isPaletteOpen: boolean;
  onTogglePalette: () => void;
  editorFontSize: string;
  onDecreaseFontSize: () => void;
  onIncreaseFontSize: () => void;
  canDecreaseFont: boolean;
  canIncreaseFont: boolean;
  linesCount: number;
  charsCount: number;
  onOpenPackages: () => void;
}

export const EditorViewControls: React.FC<EditorViewControlsProps> = ({
  isLatex,
  wordWrap,
  onToggleWordWrap,
  isPaletteOpen,
  onTogglePalette,
  editorFontSize,
  onDecreaseFontSize,
  onIncreaseFontSize,
  canDecreaseFont,
  canIncreaseFont,
  linesCount,
  charsCount,
  onOpenPackages,
}) => {
  const fontLabel =
    editorFontSize === 'sm' ? 'S' : editorFontSize === 'lg' ? 'L' : editorFontSize === 'xl' ? 'XL' : 'M';

  return (
    <div className="flex items-center space-x-1 shrink-0 ml-2">
      {isLatex && (
        <IconButton
          icon={<Package className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />}
          size="xs"
          onClick={onOpenPackages}
          tooltip="LaTeX Package Manager"
        />
      )}
      <IconButton
        icon={<Sigma className="w-3.5 h-3.5" />}
        size="xs"
        isActive={isPaletteOpen}
        onClick={onTogglePalette}
        tooltip="Toggle Symbols Palette Drawer"
      />
      <IconButton
        icon={<WrapText className="w-3.5 h-3.5" />}
        size="xs"
        isActive={wordWrap}
        onClick={onToggleWordWrap}
        tooltip={wordWrap ? 'Word Wrap ON' : 'Word Wrap OFF'}
      />
      <div className="w-px h-3.5 bg-neutral-200 dark:bg-[#252a36] my-auto mx-0.5 shrink-0" />
      <div className="flex items-center space-x-0.5">
        <IconButton icon={<Minus className="w-3 h-3" />} size="xs" onClick={onDecreaseFontSize} disabled={!canDecreaseFont} tooltip="Decrease Font" />
        <span className="text-[10px] font-mono text-neutral-500 w-4 text-center">{fontLabel}</span>
        <IconButton icon={<Plus className="w-3 h-3" />} size="xs" onClick={onIncreaseFontSize} disabled={!canIncreaseFont} tooltip="Increase Font" />
      </div>
      <div className="w-px h-3.5 bg-neutral-200 dark:bg-[#252a36] my-auto mx-0.5 shrink-0" />
      <div className="text-[10px] text-neutral-400 font-mono hidden md:inline-flex items-center space-x-1">
        <span>{linesCount.toLocaleString()} lines</span>
        <span>•</span>
        <span>{charsCount.toLocaleString()} chars</span>
      </div>
    </div>
  );
};
