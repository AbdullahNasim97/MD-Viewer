import { useState, useRef, useCallback } from 'react';
import { useViewer } from '../context/ViewerContext';
import { isLatexDocument } from '../utils/formatDetector';
import {
  useCodeFolding,
  useEditorShortcuts,
  useCodeCompletion,
  useEditorMeasurements,
} from '../components/editor';
import { getEditorMetrics } from '../components/editor/editorMetrics';

export function useTechnicalEditor(onScroll?: (e: React.UIEvent<HTMLTextAreaElement>) => void) {
  const { activeDocument, updateActiveContent, editorTextareaRef, settings } = useViewer();
  const [wordWrap, setWordWrap] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [syntaxHighlighting, setSyntaxHighlighting] = useState(true);
  const editorContainerRef = useRef<HTMLDivElement>(null);

  const isLatex = isLatexDocument(activeDocument);
  const docContent = activeDocument?.content ?? '';
  const lines = docContent ? docContent.split('\n') : [''];

  const { foldableBlocks, foldedStarts, toggleFold } = useCodeFolding(lines);
  const { handleShortcutKeyDown } = useEditorShortcuts(isLatex, updateActiveContent);

  const { style: editorStyle, lineHeight, fontSize } = getEditorMetrics(settings.editorFontSize);

  // Measurements needs a dismiss callback from completion, and completion needs the
  // gutter ref from measurements; a ref breaks that cycle.
  const dismissSuggestionsRef = useRef<() => void>();
  const dismissSuggestions = useCallback(() => dismissSuggestionsRef.current?.(), []);

  const {
    lineHeights, lineGutterRef, mirrorContainerRef, syntaxOverlayRef, handleScroll,
  } = useEditorMeasurements({
    editorTextareaRef,
    docContent,
    wordWrap,
    fontSize,
    lineHeight,
    onScroll,
    onDismissSuggestions: dismissSuggestions,
  });

  const {
    suggestions, selectedIndex, suggestionsPosition, isSuggestionsVisible,
    setIsSuggestionsVisible, checkForSuggestions, applySuggestion, handleSuggestionsKeyDown,
  } = useCodeCompletion({ editorTextareaRef, isLatex, updateActiveContent });
  dismissSuggestionsRef.current = () => setIsSuggestionsVisible(false);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (handleSuggestionsKeyDown(e)) return;
      handleShortcutKeyDown(e, e.currentTarget);
    },
    [handleShortcutKeyDown, handleSuggestionsKeyDown]
  );

  return {
    isLatex, docContent, lines, wordWrap, setWordWrap, isPaletteOpen, setIsPaletteOpen,
    syntaxHighlighting, setSyntaxHighlighting, editorContainerRef, lineGutterRef,
    mirrorContainerRef, syntaxOverlayRef, editorTextareaRef, editorStyle, lineHeight,
    foldableBlocks, foldedStarts, toggleFold, lineHeights, handleScroll, handleKeyDown,
    checkForSuggestions, isSuggestionsVisible, setIsSuggestionsVisible,
    suggestions, selectedIndex, applySuggestion, suggestionsPosition, settings, updateActiveContent,
  };
}
