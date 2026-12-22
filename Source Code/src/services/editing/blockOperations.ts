import type { TextOperation, TextState } from './lineOperations';

export type BlockStyle = 1 | 2 | 3 | 4 | 'quote';
export type ListStyle = 'bullet' | 'ordered' | 'task';

const LATEX_HEADINGS = { 1: 'section', 2: 'subsection', 3: 'subsubsection', 4: 'paragraph' } as const;
const LATEX_HEADING_RE = /^\s*\\(?:section|subsection|subsubsection|paragraph)\*?\{(.*)\}\s*$/;
const LIST_MARKER_RE = /^\s*(?:[-*+]\s+(?:\[[ xX]\]\s+)?|\d+[.)]\s+)/;

/** Replaces every line touched by the selection and selects the result */
function replaceLines({ text, start, end }: TextState, map: (lines: string[]) => string): TextState {
  const from = text.lastIndexOf('\n', start - 1) + 1;
  const nextBreak = text.indexOf('\n', end);
  const to = nextBreak === -1 ? text.length : nextBreak;
  const block = map(text.slice(from, to).split('\n'));
  const caret = from + block.length;
  return { text: text.slice(0, from) + block + text.slice(to), start: start === end ? caret : from, end: caret };
}

/** Turns the selected lines into a heading or a quote; the same style again removes it */
export const setBlockStyle = (style: BlockStyle, isLatex: boolean): TextOperation => (state) =>
  replaceLines(state, (lines) => {
    if (style === 'quote') {
      if (isLatex) return `\\begin{quote}\n${lines.join('\n') || 'Quotation'}\n\\end{quote}`;
      const isQuoted = lines.every((l) => l.startsWith('>'));
      return lines.map((l) => (isQuoted ? l.replace(/^> ?/, '') : `> ${l}`)).join('\n');
    }
    const line = lines.join(' ').trim();
    if (isLatex) {
      const title = line.match(LATEX_HEADING_RE)?.[1] ?? line;
      const heading = `\\${LATEX_HEADINGS[style]}{${title || 'Title'}}`;
      return heading === line ? title : heading;
    }
    const title = line.replace(/^#{1,6}\s+/, '');
    const heading = `${'#'.repeat(style)} ${title || 'Title'}`;
    return heading === line ? title : heading;
  });

const PLACEHOLDERS = ['First item', 'Second item'];

/** Turns the selected lines into a list, or inserts a short example on an empty line */
export const makeList = (style: ListStyle, isLatex: boolean): TextOperation => (state) =>
  replaceLines(state, (lines) => {
    const filled = lines.map((l) => l.replace(LIST_MARKER_RE, '').trim()).filter(Boolean);
    const items = filled.length > 0 ? filled : PLACEHOLDERS;
    if (isLatex) {
      const env = style === 'ordered' ? 'enumerate' : 'itemize';
      const marker = style === 'task' ? '\\item[$\\square$]' : '\\item';
      return `\\begin{${env}}\n${items.map((item) => `  ${marker} ${item}`).join('\n')}\n\\end{${env}}`;
    }
    const marker = (index: number) => ({ bullet: '-', ordered: `${index + 1}.`, task: '- [ ]' })[style];
    return items.map((item, index) => `${marker(index)} ${item}`).join('\n');
  });

export const removeFormatting = (isLatex: boolean) => (text: string) =>
  isLatex
    ? text
        .replace(/\\(?:colorbox|textcolor)(?:\[[^\]]*\])?\{[^}]+\}\{([^{}]*)\}/g, '$1')
        .replace(/\\(?:textbf|textit|underline|sout|texttt|hl|emph)\{([^{}]*)\}/g, '$1')
    : text.replace(/\*\*|~~|`|(?<!\*)\*(?!\*)/g, '').replace(/<\/?(?:u|sub|sup|mark)\b[^>]*>/g, '');
