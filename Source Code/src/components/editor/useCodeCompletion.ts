import { useState, useCallback } from 'react';
import {
  CompletionItem,
  LATEX_COMMANDS,
  MARKDOWN_SNIPPETS,
  extractCitationsFromContent,
  extractLabelsFromContent,
} from '../../utils/completionData';
import { getTextareaLineHeight } from './editorMetrics';

export interface UseCodeCompletionOptions {
  editorTextareaRef: React.RefObject<HTMLTextAreaElement | null>;
  isLatex: boolean;
  updateActiveContent: (content: string) => void;
}

export function useCodeCompletion({
  editorTextareaRef,
  isLatex,
  updateActiveContent,
}: UseCodeCompletionOptions) {
  const [suggestions, setSuggestions] = useState<CompletionItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [suggestionsPosition, setSuggestionsPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [isSuggestionsVisible, setIsSuggestionsVisible] = useState(false);
  const [triggerRange, setTriggerRange] = useState<{ start: number; end: number } | null>(null);

  // Caret pixel coordinate measurement for suggestions popup
  const getCaretCoordinates = useCallback((textarea: HTMLTextAreaElement, position: number) => {
    const computed = window.getComputedStyle(textarea);
    const div = document.createElement('div');

    const properties = [
      'direction', 'boxSizing', 'overflowX', 'overflowY',
      'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
      'borderStyle', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
      'fontStyle', 'fontVariant', 'fontWeight', 'fontStretch', 'fontSize',
      'fontSizeAdjust', 'lineHeight', 'fontFamily', 'textAlign', 'textTransform',
      'textIndent', 'textDecoration', 'letterSpacing', 'wordSpacing', 'tabSize',
    ];

    properties.forEach((prop) => {
      (div.style as any)[prop] = (computed as any)[prop];
    });

    div.style.position = 'absolute';
    div.style.visibility = 'hidden';
    div.style.whiteSpace = textarea.wrap === 'off' ? 'pre' : 'pre-wrap';
    div.style.wordBreak = 'break-word';
    div.style.overflowWrap = 'break-word';
    div.style.width = `${textarea.clientWidth}px`;

    div.textContent = textarea.value.substring(0, position);

    const span = document.createElement('span');
    span.textContent = textarea.value.substring(position) || '.';
    div.appendChild(span);

    document.body.appendChild(div);

    // The popup is position:fixed, so convert to viewport coordinates
    const rect = textarea.getBoundingClientRect();
    const caretTop = rect.top + span.offsetTop - textarea.scrollTop;
    const caretLeft = rect.left + span.offsetLeft - textarea.scrollLeft;

    document.body.removeChild(div);
    const POPUP_WIDTH = 256;
    const POPUP_HEIGHT = 224;
    const LINE_HEIGHT = getTextareaLineHeight(textarea);
    // Open below the caret, or above it when there is no room at the bottom
    const top = caretTop + LINE_HEIGHT + POPUP_HEIGHT > window.innerHeight
      ? Math.max(0, caretTop - POPUP_HEIGHT - 4)
      : caretTop + LINE_HEIGHT;
    const left = Math.max(0, Math.min(caretLeft, window.innerWidth - POPUP_WIDTH - 8));
    return { top, left };
  }, []);

  // Check for autocomplete triggers around cursor (only during active typing or explicit invocation)
  const checkForSuggestions = useCallback((explicitTrigger = false) => {
    const textarea = editorTextareaRef.current;
    if (!textarea) return;

    const pos = textarea.selectionStart;
    // Don't trigger if user has a selection range
    if (textarea.selectionEnd !== pos) {
      setIsSuggestionsVisible(false);
      return;
    }

    const value = textarea.value;
    const textBeforeCursor = value.substring(0, pos);
    const textAfterCursor = value.substring(pos);

    // If cursor is immediately followed by a word character or tag bracket, user is inside an existing word/tag
    if (!explicitTrigger && /^[a-zA-Z0-9_{}[\]<>-]/.test(textAfterCursor)) {
      setIsSuggestionsVisible(false);
      return;
    }

    // 1. Citation trigger: \cite{...
    const citeMatch = textBeforeCursor.match(/\\cite\{([^}]*)$/);
    if (citeMatch) {
      const query = citeMatch[1].toLowerCase();
      const citations = extractCitationsFromContent(textarea.value);
      const filtered = citations.filter((c) =>
        c.label.toLowerCase().includes(query) || c.detail.toLowerCase().includes(query)
      );

      if (filtered.length > 0) {
        const replaceStart = pos - citeMatch[0].length;
        setTriggerRange({ start: replaceStart, end: pos });
        setSuggestions(filtered);
        setSelectedIndex(0);

        const coords = getCaretCoordinates(textarea, pos);
        setSuggestionsPosition(coords);
        setIsSuggestionsVisible(true);
        return;
      }
    }

    // 2. Cross-reference trigger: \ref{... or \eqref{...
    const refMatch = textBeforeCursor.match(/\\(?:ref|eqref)\{([^}]*)$/);
    if (refMatch) {
      const query = refMatch[1].toLowerCase();
      const labels = extractLabelsFromContent(textarea.value);
      const filtered = labels.filter((l) =>
        l.label.toLowerCase().includes(query) || l.detail.toLowerCase().includes(query)
      );

      if (filtered.length > 0) {
        const replaceStart = pos - refMatch[0].length;
        setTriggerRange({ start: replaceStart, end: pos });
        setSuggestions(filtered);
        setSelectedIndex(0);

        const coords = getCaretCoordinates(textarea, pos);
        setSuggestionsPosition(coords);
        setIsSuggestionsVisible(true);
        return;
      }
    }

    // 3. LaTeX command trigger: \something
    const cmdMatch = textBeforeCursor.match(/\\([a-zA-Z*]*)$/);
    if (cmdMatch && isLatex) {
      const query = cmdMatch[1].toLowerCase();
      const filtered = LATEX_COMMANDS.filter((cmd) =>
        cmd.label.toLowerCase().includes(query) || cmd.detail.toLowerCase().includes(query)
      );

      if (filtered.length > 0) {
        const replaceStart = pos - cmdMatch[0].length;
        setTriggerRange({ start: replaceStart, end: pos });
        setSuggestions(filtered);
        setSelectedIndex(0);

        const coords = getCaretCoordinates(textarea, pos);
        setSuggestionsPosition(coords);
        setIsSuggestionsVisible(true);
        return;
      }
    }

    // 4. Markdown trigger: # or ``` or [
    if (!isLatex) {
      const mdMatch = textBeforeCursor.match(/(?:^|\n)(#{1,4}\s*|```[a-z]*|\[[^\]]*\]?)$/);
      if (mdMatch) {
        const trigger = mdMatch[1].trim();
        const filtered = MARKDOWN_SNIPPETS.filter((s) =>
          s.label.toLowerCase().startsWith(trigger) || s.insertText.startsWith(trigger)
        );

        if (filtered.length > 0) {
          const replaceStart = pos - trigger.length;
          setTriggerRange({ start: replaceStart, end: pos });
          setSuggestions(filtered);
          setSelectedIndex(0);

          const coords = getCaretCoordinates(textarea, pos);
          setSuggestionsPosition(coords);
          setIsSuggestionsVisible(true);
          return;
        }
      }
    }

    // No triggers matched
    setIsSuggestionsVisible(false);
  }, [editorTextareaRef, isLatex, getCaretCoordinates]);

  // Insert chosen suggestion into textarea
  const applySuggestion = useCallback((item: CompletionItem) => {
    const textarea = editorTextareaRef.current;
    if (!textarea || !triggerRange) return;

    const val = textarea.value;
    const before = val.substring(0, triggerRange.start);
    const after = val.substring(triggerRange.end);

    const newContent = before + item.insertText + after;
    updateActiveContent(newContent);

    const newCursorPos = triggerRange.start + item.insertText.length + (item.cursorOffset || 0);

    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = newCursorPos;
      textarea.selectionEnd = newCursorPos;
    }, 0);

    setIsSuggestionsVisible(false);
    setTriggerRange(null);
  }, [editorTextareaRef, triggerRange, updateActiveContent]);

  // Handle keyboard events for autocomplete navigation
  const handleSuggestionsKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>): boolean => {
    // Ctrl + Space: Manually trigger autocomplete at cursor
    if ((e.ctrlKey || e.metaKey) && e.key === ' ') {
      e.preventDefault();
      checkForSuggestions(true);
      return true;
    }

    // Autocomplete popup keyboard navigation
    if (isSuggestionsVisible && suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (i + 1) % suggestions.length);
        return true;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => (i - 1 + suggestions.length) % suggestions.length);
        return true;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        applySuggestion(suggestions[selectedIndex]);
        return true;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsSuggestionsVisible(false);
        return true;
      }
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) {
        setIsSuggestionsVisible(false);
      }
    }

    return false;
  }, [isSuggestionsVisible, suggestions, selectedIndex, checkForSuggestions, applySuggestion]);

  return {
    suggestions,
    selectedIndex,
    setSelectedIndex,
    suggestionsPosition,
    isSuggestionsVisible,
    setIsSuggestionsVisible,
    checkForSuggestions,
    applySuggestion,
    handleSuggestionsKeyDown,
  };
}
