import { useEffect, useMemo, useState } from 'react';
import { useViewer } from '../context/ViewerContext';
import { buildSearchRegex, findMatches, replaceMatch } from '../utils/textSearch';

/** Find and replace over the document text. Matches are shown by selecting them in the editor. */
export function useDocumentSearch() {
  const { searchQuery, activeDocument, activeTabId, updateActiveContent, editorTextareaRef, viewMode } = useViewer();
  const { content } = activeDocument;
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [index, setIndex] = useState(0);

  const matches = useMemo(
    () => findMatches(content, buildSearchRegex(searchQuery, { matchCase, wholeWord })),
    [content, searchQuery, matchCase, wholeWord]
  );
  const current = Math.min(index, Math.max(0, matches.length - 1));

  useEffect(() => setIndex(0), [searchQuery, matchCase, wholeWord, activeTabId]);

  const reveal = (target: number, backwards = false) => {
    const match = matches[target];
    if (!match) return;
    const editor = editorTextareaRef.current;
    if (editor && viewMode !== 'continuous') {
      // Focusing makes the browser scroll to the selection; focus then returns to the search field
      const field = document.activeElement as HTMLElement | null;
      editor.setSelectionRange(match.start, match.start);
      editor.blur();
      editor.focus();
      editor.setSelectionRange(match.start, match.end);
      field?.focus();
    } else {
      // Non-standard but available in Chromium: selects the text in the preview
      (window as any).find?.(searchQuery, matchCase, backwards, true, wholeWord, false, false);
    }
  };

  const step = (by: 1 | -1) => {
    if (matches.length === 0) return;
    const next = (current + by + matches.length) % matches.length;
    setIndex(next);
    reveal(next, by === -1);
  };

  const replaceCurrent = (replacement: string) => {
    const match = matches[current];
    if (match) updateActiveContent(replaceMatch(content, match, replacement));
  };

  const replaceAll = (replacement: string) => {
    // Back to front, so earlier positions stay valid
    updateActiveContent([...matches].reverse().reduce((text, match) => replaceMatch(text, match, replacement), content));
  };

  return {
    matchCase, setMatchCase, wholeWord, setWholeWord, count: matches.length, position: matches.length ? current + 1 : 0,
    next: () => step(1), previous: () => step(-1), replaceCurrent, replaceAll,
  };
}
