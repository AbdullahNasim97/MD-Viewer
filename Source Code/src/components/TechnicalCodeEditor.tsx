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
    editorTextareaRef, fontSizeClass, foldableBlocks, foldedStarts, toggleFold,
    lineHeights, measurementMirrorRef, handleScroll, handleKeyDown,
    checkForSuggestions, isSuggestionsVisible, setIsSuggestionsVisible,
    suggestions, selectedIndex, applySuggestion, suggestionsPosition, settings, updateActiveContent,
  } = useTechnicalEditor(onScroll);

  return (
    <div ref={editorContainerRef} className="flex-1 flex flex-col h-full bg-white dark:bg-[#0f1115] overflow-hidden select-text relative">
      <div ref={measurementMirrorRef} aria-hidden="true" className={`absolute -left-[9999px] -top-[9999px] font-mono leading-6 p-4 invisible pointer-events-none ${fontSizeClass} ${wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}`}>
        {lines.map((line, i) => <div key={i}>{line || '\u00A0'}</div>)}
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
        {settings.showLineNumbers && (
          <EditorLineGutter
            gutterRef={lineGutterRef}
            lines={lines}
            lineHeights={lineHeights}
            foldableBlocks={foldableBlocks}
            foldedStarts={foldedStarts}
            toggleFold={toggleFold}
            fontSizeClass={fontSizeClass}
          />
        )}

        {syntaxHighlighting && isLatex && (
          <SyntaxOverlay lines={lines} fontSizeClass={fontSizeClass} wordWrap={wordWrap} />
        )}

        <textarea
          ref={editorTextareaRef}
          value={docContent}
          onChange={(e) => { updateActiveContent(e.target.value); checkForSuggestions(e.target); }}
          onKeyDown={handleKeyDown}
          onClick={() => isSuggestionsVisible && setIsSuggestionsVisible(false)}
          onScroll={handleScroll}
          placeholder={isLatex ? 'Type LaTeX code here... (Type \\ for suggestions)' : 'Type markdown code here...'}
          spellCheck={!!settings.spellCheck}
          wrap={wordWrap ? 'soft' : 'off'}
          className={`flex-1 p-4 bg-transparent outline-none resize-none font-mono leading-6 ${syntaxHighlighting && isLatex ? 'text-transparent caret-neutral-900 dark:caret-white selection:bg-blue-400/35 selection:text-transparent' : 'text-neutral-900 dark:text-neutral-100 selection:bg-blue-100 dark:selection:bg-blue-900/60'} ${fontSizeClass} ${wordWrap ? '' : 'whitespace-pre overflow-x-auto'}`}
        />

        <FloatingBubbleMenu textareaRef={editorTextareaRef} />
        <SymbolPaletteDrawer isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
        {isSuggestionsVisible && (
          <EditorSuggestionsPopup suggestions={suggestions} selectedIndex={selectedIndex} onSelect={applySuggestion} position={suggestionsPosition} onClose={() => setIsSuggestionsVisible(false)} />
        )}
      </div>
    </div>
  );
};
