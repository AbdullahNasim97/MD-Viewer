import { useCallback, useState } from 'react';
import { applyTextOperation } from '../../services/editing/applyTextOperation';
import { getCaretCoordinates } from '../../utils/caretCoordinates';
import { CompletionItem } from '../../utils/completionData';
import { CompletionMatch, findCompletions } from '../../utils/completionTriggers';

const POPUP_WIDTH = 256;
const POPUP_HEIGHT = 224;

export interface UseCodeCompletionOptions {
  editorTextareaRef: React.RefObject<HTMLTextAreaElement | null>;
  isLatex: boolean;
  updateActiveContent: (content: string) => void;
}

/** Below the caret, or above it when there is no room at the bottom of the window */
function popupPosition(textarea: HTMLTextAreaElement) {
  const caret = getCaretCoordinates(textarea, textarea.selectionStart);
  const below = caret.top + caret.lineHeight;
  return {
    top: below + POPUP_HEIGHT > window.innerHeight ? Math.max(0, caret.top - POPUP_HEIGHT - 4) : below,
    left: Math.max(0, Math.min(caret.left, window.innerWidth - POPUP_WIDTH - 8)),
  };
}

export function useCodeCompletion({ editorTextareaRef, isLatex, updateActiveContent }: UseCodeCompletionOptions) {
  const [completion, setCompletion] = useState<(CompletionMatch & { top: number; left: number }) | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dismissSuggestions = useCallback(() => setCompletion(null), []);

  const checkForSuggestions = useCallback(
    (isExplicit = false) => {
      const textarea = editorTextareaRef.current;
      if (!textarea) return;
      const { value, selectionStart: caret, selectionEnd } = textarea;
      // Typing inside an existing word is an edit, not the start of a command
      const isInsideWord = /^[\w{[<-]/.test(value.slice(caret, caret + 1));
      const match = caret !== selectionEnd || (isInsideWord && !isExplicit) ? null : findCompletions(value, caret, isLatex);
      setCompletion(match && { ...match, ...popupPosition(textarea) });
      setSelectedIndex(0);
    },
    [editorTextareaRef, isLatex]
  );

  const applySuggestion = useCallback(
    (item: CompletionItem) => {
      if (!completion) return;
      applyTextOperation(editorTextareaRef.current, updateActiveContent, ({ text, end }) => {
        const caret = completion.start + item.insertText.length + (item.cursorOffset ?? 0);
        return { text: text.slice(0, completion.start) + item.insertText + text.slice(end), start: caret, end: caret };
      });
      setCompletion(null);
    },
    [completion, editorTextareaRef, updateActiveContent]
  );

  /** Returns true when the key was used by the suggestions list */
  const handleSuggestionsKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>): boolean => {
    const isTrigger = (e.ctrlKey || e.metaKey) && e.key === ' ';
    if (isTrigger) checkForSuggestions(true);
    else if (!completion) return false;
    else if (e.key === 'ArrowDown') setSelectedIndex((i) => (i + 1) % completion.items.length);
    else if (e.key === 'ArrowUp') setSelectedIndex((i) => (i - 1 + completion.items.length) % completion.items.length);
    else if (e.key === 'Enter' || e.key === 'Tab') applySuggestion(completion.items[selectedIndex]);
    else if (e.key === 'Escape') dismissSuggestions();
    else {
      if (/^(Arrow(Left|Right)|Home|End|Page(Up|Down))$/.test(e.key)) dismissSuggestions();
      return false;
    }
    e.preventDefault();
    return true;
  };

  return { completion, selectedIndex, dismissSuggestions, checkForSuggestions, applySuggestion, handleSuggestionsKeyDown };
}
