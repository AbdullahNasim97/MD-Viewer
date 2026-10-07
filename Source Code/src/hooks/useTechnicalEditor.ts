import { useState, useRef, useCallback } from 'react';
import { useViewer } from '../context/ViewerContext';
import { isLatexDocument } from '../utils/formatDetector';
import {
  useCodeFolding,
  useEditorShortcuts,
  useCodeCompletion,
  useEditorMeasurements,
} from '../components/editor';

export function useTechnicalEditor(onScroll?: (e: React.UIEvent<HTMLTextAreaElement>) => void) {
  const { activeDocument, updateActiveContent, editorTextareaRef, settings } = useViewer();
  const [wordWrap, setWordWrap] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [syntaxHighlighting, setSyntaxHighlighting] = useState(true);
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const lineGutterRef = useRef<HTMLDivElement>(null);

  const isLatex = isLatexDocument(activeDocument);
  const docContent = activeDocument?.content ?? '';
  const lines = docContent ? docContent.split('\n') : [''];

  const { foldableBlocks, foldedStarts, toggleFold } = useCodeFolding(lines);
  const { handleShortcutKeyDown } = useEditorShortcuts(isLatex, updateActiveContent);

  const fontSizeClass =
    settings.editorFontSize === 'sm'
      ? 'text-xs'
      : settings.editorFontSize === 'lg'
      ? 'text-base'
      : settings.editorFontSize === 'xl'
      ? 'text-lg'
      : 'text-xs sm:text-sm';

  const {
    suggestions, selectedIndex, suggestionsPosition, isSuggestionsVisible,
    setIsSuggestionsVisible, checkForSuggestions, applySuggestion, handleSuggestionsKeyDown,
  } = useCodeCompletion(editorTextareaRef, updateActiveContent);

  const { lineHeights, measurementMirrorRef } = useEditorMeasurements(
    editorContainerRef, lines, wordWrap, 14
  );

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLTextAreaElement>) => {
      if (lineGutterRef.current) lineGutterRef.current.scrollTop = e.currentTarget.scrollTop;
      onScroll?.(e);
    },
    [onScroll]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (handleShortcutKeyDown(e)) return;
      if (handleSuggestionsKeyDown(e)) return;
    },
    [handleShortcutKeyDown, handleSuggestionsKeyDown]
  );

  return {
    isLatex, docContent, lines, wordWrap, setWordWrap, isPaletteOpen, setIsPaletteOpen,
    syntaxHighlighting, setSyntaxHighlighting, editorContainerRef, lineGutterRef,
    editorTextareaRef, fontSizeClass, foldableBlocks, foldedStarts, toggleFold,
    lineHeights, measurementMirrorRef, handleScroll, handleKeyDown,
    checkForSuggestions, isSuggestionsVisible, setIsSuggestionsVisible,
    suggestions, selectedIndex, applySuggestion, suggestionsPosition, settings, updateActiveContent,
  };
}
