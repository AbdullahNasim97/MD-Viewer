import React from 'react';
import { EditorActionBar, FloatingBubbleMenu, EditorSuggestionsPopup, SymbolPaletteDrawer, SyntaxOverlay } from './editor';
import { EditorLineGutter } from './editor/EditorLineGutter';
import { useTechnicalEditor } from '../hooks/useTechnicalEditor';

export const TechnicalCodeEditor: React.FC<{
  onScroll?: (e: React.UIEvent<HTMLTextAreaElement>) => void;
}> = ({ onScroll }) => {
  const {
    isLatex, docContent, lines, wordWrap, setWordWrap, isPaletteOpen, setIsPaletteOpen,
    syntaxHighlighting, setSyntaxHighlighting, editorContainerRef, lineGutterRef,
    mirrorContainerRef, syntaxOverlayRef, editorTextareaRef, editorStyle, lineHeight,
    foldableBlocks, foldedStarts, toggleFold, lineHeights, handleScroll, handleKeyDown,
    checkForSuggestions, isSuggestionsVisible, setIsSuggestionsVisible,
    suggestions, selectedIndex, applySuggestion, suggestionsPosition, settings, updateActiveContent,
  } = useTechnicalEditor(onScroll);

  const showOverlay = syntaxHighlighting && isLatex;
  const wrapClass = wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre';

  return (
    <div ref={editorContainerRef} className="flex-1 flex flex-col h-full bg-white dark:bg-[#0f1115] overflow-hidden select-text relative">
      {/* Off-screen mirror used to measure wrapped line heights for the gutter */}
      <div ref={mirrorContainerRef} aria-hidden="true" style={editorStyle} className={`absolute -left-[9999px] -top-[9999px] font-mono invisible pointer-events-none ${wrapClass}`}>
        {lines.map((line, i) => <div key={i}>{line || ' '}</div>)}
      </div>

      <EditorActionBar
        wordWrap={wordWrap}
        onToggleWordWrap={() => setWordWrap(!wordWrap)}
        isPaletteOpen={isPaletteOpen}
        onTogglePalette={() => setIsPaletteOpen(!isPaletteOpen)}
        syntaxHighlighting={syntaxHighlighting}
        onToggleSyntaxHighlighting={() => setSyntaxHighlighting(!syntaxHighlighting)}
        linesCount={lines.length}
        charsCount={docContent.length}
      />

      <div className="flex-1 flex overflow-hidden relative">
        {settings.lineNumbers && (
          <EditorLineGutter
            gutterRef={lineGutterRef}
            lines={lines}
            lineHeights={lineHeights}
            foldableBlocks={foldableBlocks}
            foldedStarts={foldedStarts}
            toggleFold={toggleFold}
            style={editorStyle}
            lineHeight={lineHeight}
          />
        )}

        {/* Overlay and textarea share this box so their text lines up exactly */}
        <div className="flex-1 flex relative overflow-hidden">
          {showOverlay && (
            <SyntaxOverlay ref={syntaxOverlayRef} lines={lines} style={editorStyle} lineHeight={lineHeight} wordWrap={wordWrap} />
          )}

          <textarea
            ref={editorTextareaRef}
            value={docContent}
            onChange={(e) => { updateActiveContent(e.target.value); checkForSuggestions(); }}
            onKeyDown={handleKeyDown}
            onClick={() => isSuggestionsVisible && setIsSuggestionsVisible(false)}
            onScroll={handleScroll}
            placeholder={isLatex ? 'Type LaTeX code here... (Type \\ for suggestions)' : 'Type markdown code here...'}
            spellCheck={!!settings.spellCheck}
            wrap={wordWrap ? 'soft' : 'off'}
            className={`relative flex-1 p-4 bg-transparent outline-none resize-none font-mono [scrollbar-gutter:stable] ${showOverlay ? 'text-transparent caret-neutral-900 dark:caret-white selection:bg-blue-400/35 selection:text-transparent' : 'text-neutral-900 dark:text-neutral-100 selection:bg-blue-100 dark:selection:bg-blue-900/60'} ${wordWrap ? '' : 'whitespace-pre overflow-x-auto'}`}
            style={editorStyle}
          />
        </div>

        <FloatingBubbleMenu textareaRef={editorTextareaRef} />
        <SymbolPaletteDrawer isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
        {isSuggestionsVisible && (
          <EditorSuggestionsPopup suggestions={suggestions} selectedIndex={selectedIndex} onSelect={applySuggestion} position={suggestionsPosition} onClose={() => setIsSuggestionsVisible(false)} />
        )}
      </div>
    </div>
  );
};
