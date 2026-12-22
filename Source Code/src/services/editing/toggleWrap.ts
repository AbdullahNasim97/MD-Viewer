import type { TextOperation } from './lineOperations';

export type InlineFormat = 'bold' | 'italic' | 'underline' | 'strikethrough' | 'code';

const MARKDOWN: Record<InlineFormat, [string, string]> = {
  bold: ['**', '**'],
  italic: ['*', '*'],
  underline: ['<u>', '</u>'],
  strikethrough: ['~~', '~~'],
  code: ['`', '`'],
};

const LATEX: Record<InlineFormat, [string, string]> = {
  bold: ['\\textbf{', '}'],
  italic: ['\\textit{', '}'],
  underline: ['\\underline{', '}'],
  strikethrough: ['\\sout{', '}'],
  code: ['\\texttt{', '}'],
};

export const inlineMarkers = (format: InlineFormat, isLatex: boolean) => (isLatex ? LATEX : MARKDOWN)[format];

/** `*` also matches the inner half of `**`, so italic must not unwrap bold text */
const isBoldEdge = (text: string, prefix: string) => prefix === '*' && /^\*\*(?!\*)/.test(text);

/** Wraps the selection (or a placeholder) in markers, or removes them when they are already there */
export const toggleWrap = (prefix: string, suffix: string): TextOperation => ({ text, start, end }) => {
  const selected = text.slice(start, end);
  const before = text.slice(0, start);
  const after = text.slice(end);

  const wrappedInside =
    selected.length >= prefix.length + suffix.length && selected.startsWith(prefix) && selected.endsWith(suffix);
  if (wrappedInside && !isBoldEdge(selected, prefix)) {
    const inner = selected.slice(prefix.length, selected.length - suffix.length);
    return { text: before + inner + after, start, end: start + inner.length };
  }
  const wrappedOutside = selected && before.endsWith(prefix) && after.startsWith(suffix);
  if (wrappedOutside && !(prefix === '*' && before.endsWith('**') && !before.endsWith('***'))) {
    const from = start - prefix.length;
    return { text: before.slice(0, from) + selected + after.slice(suffix.length), start: from, end: from + selected.length };
  }
  const inner = selected || 'text';
  const from = start + prefix.length;
  return { text: before + prefix + inner + suffix + after, start: from, end: from + inner.length };
};
