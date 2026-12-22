import type { ViewerContextType } from '../../context/ViewerContext';
import { isLatexDocument } from '../../utils/formatDetector';
import { latexTableAt } from '../tables/latexTable';
import { markdownTableAt } from '../tables/markdownTable';
import type { MenuContext } from './types';

const DICTIONARY_KEY = 'luminamd_user_dictionary';

function userDictionary(): string[] {
  try {
    const words = JSON.parse(localStorage.getItem(DICTIONARY_KEY) || '[]');
    return Array.isArray(words) ? words : [];
  } catch {
    return [];
  }
}

export function addToDictionary(word: string) {
  localStorage.setItem(DICTIONARY_KEY, JSON.stringify([...new Set([...userDictionary(), word.toLowerCase()])]));
}

function spellingAt(text: string, caret: number): MenuContext['spelling'] {
  const before = text.slice(0, caret).match(/[\p{L}']*$/u)![0];
  const after = text.slice(caret).match(/^[\p{L}']*/u)![0];
  const word = before + after;
  const start = caret - before.length;
  // Commands such as \textbf are not words
  if (word.length < 3 || text[start - 1] === '\\' || userDictionary().includes(word.toLowerCase())) return null;
  const { isMisspelled, suggestions } = window.electronAPI?.checkSpelling?.(word) ?? { isMisspelled: false, suggestions: [] };
  return isMisspelled ? { word, start, end: caret + after.length, suggestions } : null;
}

export function createMenuContext(viewer: ViewerContextType): MenuContext {
  const editor = viewer.editorTextareaRef.current;
  const isLatex = isLatexDocument(viewer.activeDocument);
  if (!editor) {
    return { viewer, editor, isLatex, selectedText: window.getSelection()?.toString() ?? '', table: null, spelling: null };
  }
  const { value, selectionStart: start, selectionEnd: end } = editor;
  return {
    viewer,
    editor,
    isLatex,
    selectedText: value.slice(start, end),
    line: value.slice(0, start).split('\n').length,
    table: (isLatex ? latexTableAt : markdownTableAt)(value, start),
    spelling: start === end ? spellingAt(value, start) : null,
  };
}
