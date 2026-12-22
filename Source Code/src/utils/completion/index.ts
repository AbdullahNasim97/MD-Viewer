import { findCitationKeys, findLabels } from './documentKeys';
import { LATEX_MATH_COMMANDS } from './latexMathCommands';
import { LATEX_TEXT_COMMANDS } from './latexTextCommands';
import { MARKDOWN_SNIPPETS } from './markdownSnippets';
import type { CompletionItem } from './types';

const LATEX_COMMANDS = [...LATEX_TEXT_COMMANDS, ...LATEX_MATH_COMMANDS];

export interface CompletionMatch {
  items: CompletionItem[];
  /** Text from here to the caret is replaced by the chosen item */
  start: number;
}

const matching = (items: CompletionItem[], query: string) => {
  const q = query.toLowerCase();
  const contains = items.filter((i) => i.label.toLowerCase().includes(q) || i.detail.toLowerCase().includes(q));
  // Names that start with what was typed come first
  const startsWith = (i: CompletionItem) => Number(i.label.toLowerCase().replace(/^\\/, '').startsWith(q));
  return contains.sort((a, b) => startsWith(b) - startsWith(a));
};

/** Suggestions for the text just before the caret, or null when nothing applies */
export function findCompletions(text: string, caret: number, isLatex: boolean): CompletionMatch | null {
  const before = text.slice(Math.max(0, caret - 200), caret);
  const result = (match: string, items: CompletionItem[]) =>
    items.length > 0 ? { items, start: caret - match.length } : null;

  const cite = before.match(/\\cite\{([^}]*)$/);
  if (cite) return result(cite[0], matching(findCitationKeys(text), cite[1]));

  const ref = before.match(/\\(?:ref|eqref)\{([^}]*)$/);
  if (ref) return result(ref[0], matching(findLabels(text), ref[1]));

  if (isLatex) {
    const command = before.match(/\\([a-zA-Z*]*)$/);
    return command && result(command[0], matching(LATEX_COMMANDS, command[1]));
  }

  const snippet = before.match(/(?:^|\n)(#{1,4}|```[a-z]*|\[[^\]]*\]?)$/)?.[1];
  if (!snippet) return null;
  return result(snippet, MARKDOWN_SNIPPETS.filter((s) => s.label.toLowerCase().startsWith(snippet) || s.insertText.startsWith(snippet)));
}

export type { CompletionItem } from './types';
