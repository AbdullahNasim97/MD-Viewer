import React from 'react';
import { useViewer } from '../../context/ViewerContext';
import { useFormattingActions } from '../../hooks/useFormattingActions';
import { ModeAndHeadingControls } from './action-bar/ModeAndHeadingControls';
import { InlineFormatControls } from './action-bar/InlineFormatControls';
import { InsertActionControls } from './action-bar/InsertActionControls';
import { EditorViewControls } from './action-bar/EditorViewControls';

export interface EditorActionBarProps {
  wordWrap: boolean;
  onToggleWordWrap: () => void;
  isPaletteOpen: boolean;
  onTogglePalette: () => void;
  syntaxHighlighting: boolean;
  onToggleSyntaxHighlighting: () => void;
  linesCount: number;
  charsCount: number;
}

const FONT_SIZES = ['sm', 'default', 'lg', 'xl'] as const;

export const EditorActionBar: React.FC<EditorActionBarProps> = ({
  wordWrap,
  onToggleWordWrap,
  isPaletteOpen,
  onTogglePalette,
  linesCount,
  charsCount,
}) => {
  const { activeDocument, insertTextAtCursor, setActiveModal, settings, updateSettings } = useViewer();
  const {
    isLatex,
    applyHeading,
    applyBold,
    applyItalic,
    applyUnderline,
    applyStrikethrough,
    applyCode,
    applyHighlight,
    insertList,
  } = useFormattingActions({ activeDocument, insertTextAtCursor });

  const fontIndex = FONT_SIZES.indexOf((settings.editorFontSize as any) || 'default');

  return (
    <div className="no-print h-8.5 border-b border-neutral-200/80 dark:border-[#202530] bg-white/90 dark:bg-[#111317]/90 backdrop-blur-xs flex items-center justify-between px-2.5 select-none shrink-0 text-xs transition-colors">
      <div className="flex items-center space-x-1 overflow-x-auto scrollbar-none py-0.5">
        <ModeAndHeadingControls
          isLatex={isLatex}
          onConvertClick={() => setActiveModal('convert')}
          onApplyHeading={applyHeading}
        />
        <div className="w-px h-3.5 bg-neutral-200 dark:bg-[#252a36] my-auto mx-0.5 shrink-0" />
        <InlineFormatControls
          onApplyBold={applyBold}
          onApplyItalic={applyItalic}
          onApplyUnderline={applyUnderline}
          onApplyStrikethrough={applyStrikethrough}
          onApplyCode={applyCode}
          onApplyHighlight={applyHighlight}
        />
        <div className="w-px h-3.5 bg-neutral-200 dark:bg-[#252a36] my-auto mx-0.5 shrink-0" />
        <InsertActionControls
          isLatex={isLatex}
          onInsertList={insertList}
          onOpenModal={(m) => setActiveModal(m)}
        />
      </div>

      <EditorViewControls
        isLatex={isLatex}
        wordWrap={wordWrap}
        onToggleWordWrap={onToggleWordWrap}
        isPaletteOpen={isPaletteOpen}
        onTogglePalette={onTogglePalette}
        editorFontSize={(settings.editorFontSize as string) || 'default'}
        onDecreaseFontSize={() => fontIndex > 0 && updateSettings({ editorFontSize: FONT_SIZES[fontIndex - 1] })}
        onIncreaseFontSize={() => fontIndex < FONT_SIZES.length - 1 && updateSettings({ editorFontSize: FONT_SIZES[fontIndex + 1] })}
        canDecreaseFont={fontIndex > 0}
        canIncreaseFont={fontIndex < FONT_SIZES.length - 1}
        linesCount={linesCount}
        charsCount={charsCount}
        onOpenPackages={() => setActiveModal('packages')}
      />
    </div>
  );
};
