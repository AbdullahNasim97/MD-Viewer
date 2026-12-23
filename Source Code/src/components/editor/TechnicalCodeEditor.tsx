import React, { useState } from 'react';
import { useTechnicalEditor } from '../../hooks/useTechnicalEditor';
import { SourceHeader } from './SourceHeader';
import { EditorLineGutter } from './EditorLineGutter';
import { EditorSuggestionsPopup } from './EditorSuggestionsPopup';
import { FloatingBubbleMenu } from './FloatingBubbleMenu';
import { SymbolPaletteDrawer } from './SymbolPaletteDrawer';
import { SyntaxOverlay } from './SyntaxOverlay';

/** With the overlay on, the textarea's own text is transparent and only its caret shows */
const OVERLAID_TEXT = 'text-transparent caret-neutral-900 dark:caret-white selection:bg-blue-400/35 selection:text-transparent';
const PLAIN_TEXT = 'text-neutral-900 dark:text-neutral-100 selection:bg-blue-200 dark:selection:bg-blue-900';

export const TechnicalCodeEditor: React.FC<{ onScroll?: () => void }> = ({ onScroll }) => {
  const editor = useTechnicalEditor(onScroll);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const { isLatex, content, lines, settings, metrics, completion } = editor;
  const { wordWrap } = settings;
  const { style, lineHeight } = metrics;
  const wrapClass = wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre';

  return (
    <div className="flex-1 flex flex-col h-full bg-panel overflow-hidden select-text relative">
      {/* Off-screen copy of the text, used to measure wrapped line heights for the gutter */}
      {wordWrap && settings.lineNumbers && (
        <div ref={editor.mirrorContainerRef} aria-hidden="true" style={style} className={`absolute -left-[9999px] font-mono invisible pointer-events-none ${wrapClass}`}>
          {lines.map((line, i) => <div key={i}>{line || ' '}</div>)}
        </div>
      )}

      <SourceHeader isLatex={isLatex} isPaletteOpen={isPaletteOpen} onTogglePalette={() => setIsPaletteOpen(!isPaletteOpen)} />

      <div className="flex-1 flex overflow-hidden relative">
        {settings.lineNumbers && (
          <EditorLineGutter gutterRef={editor.lineGutterRef} lineCount={lines.length} lineHeights={editor.lineHeights} style={style} lineHeight={lineHeight} />
        )}

        {/* Overlay and textarea share this box so their text lines up exactly */}
        <div className="flex-1 flex relative overflow-hidden">
          {isLatex && <SyntaxOverlay ref={editor.syntaxOverlayRef} lines={lines} style={style} lineHeight={lineHeight} wordWrap={wordWrap} />}
          <textarea
            ref={editor.editorTextareaRef}
            value={content}
            onChange={(e) => {
              editor.updateActiveContent(e.target.value);
              editor.checkForSuggestions();
            }}
            onKeyDown={editor.handleKeyDown}
            onClick={editor.dismissSuggestions}
            onScroll={editor.handleScroll}
            aria-label="Document source"
            placeholder={isLatex ? 'Write LaTeX here. Type \\ for suggestions.' : 'Write Markdown here.'}
            spellCheck={Boolean(settings.spellCheck)}
            wrap={wordWrap ? 'soft' : 'off'}
            className={`relative flex-1 p-4 bg-transparent caret-accent outline-none resize-none font-mono [scrollbar-gutter:stable] placeholder:text-muted ${isLatex ? OVERLAID_TEXT : PLAIN_TEXT} ${wordWrap ? '' : 'whitespace-pre overflow-x-auto'}`}
            style={style}
          />
        </div>

        <FloatingBubbleMenu textareaRef={editor.editorTextareaRef} />
        <SymbolPaletteDrawer isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
        {completion && (
          <EditorSuggestionsPopup suggestions={completion.items} selectedIndex={editor.selectedIndex} onSelect={editor.applySuggestion} position={completion} onClose={editor.dismissSuggestions} />
        )}
      </div>
    </div>
  );
};
