/** Pure text edits: each takes the text and selection and returns the new ones. */
export interface TextState {
  text: string;
  start: number;
  end: number;
}

export type TextOperation = (state: TextState) => TextState | null;

/** Start of the first selected line and end of the last one (without its newline) */
function selectedLines({ text, start, end }: TextState) {
  const from = text.lastIndexOf('\n', start - 1) + 1;
  // A selection that stops right after a newline does not include the next line
  const last = end > start && text[end - 1] === '\n' ? end - 1 : end;
  const next = text.indexOf('\n', last);
  return { from, to: next === -1 ? text.length : next };
}

function mapSelectedLines(state: TextState, map: (lines: string[]) => string[]): TextState {
  const { from, to } = selectedLines(state);
  const before = state.text.slice(from, to).split('\n');
  const after = map(before);
  const block = after.join('\n');
  const text = state.text.slice(0, from) + block + state.text.slice(to);
  if (state.start !== state.end) return { text, start: from, end: from + block.length };
  const caret = Math.max(from, state.start + (after[0].length - before[0].length));
  return { text, start: caret, end: caret };
}

export const deleteLines: TextOperation = (state) => {
  const { from, to } = selectedLines(state);
  const isLast = to === state.text.length;
  const cutFrom = isLast ? Math.max(0, from - 1) : from;
  const text = state.text.slice(0, cutFrom) + state.text.slice(isLast ? to : to + 1);
  const caret = Math.min(from, text.length);
  return { text, start: caret, end: caret };
};

export const insertLineBelow: TextOperation = (state) => {
  const { to } = selectedLines(state);
  return { text: `${state.text.slice(0, to)}\n${state.text.slice(to)}`, start: to + 1, end: to + 1 };
};

export const insertLineAbove: TextOperation = (state) => {
  const { from } = selectedLines(state);
  return { text: `${state.text.slice(0, from)}\n${state.text.slice(from)}`, start: from, end: from };
};

export const moveLines = (direction: 'up' | 'down'): TextOperation => (state) => {
  const { text, start, end } = state;
  const { from, to } = selectedLines(state);
  const block = text.slice(from, to);
  if (direction === 'up') {
    if (from === 0) return null;
    const prevFrom = text.lastIndexOf('\n', from - 2) + 1;
    const previous = text.slice(prevFrom, from - 1);
    const shift = previous.length + 1;
    return { text: `${text.slice(0, prevFrom)}${block}\n${previous}${text.slice(to)}`, start: start - shift, end: end - shift };
  }
  if (to === text.length) return null;
  const nextEnd = text.indexOf('\n', to + 1);
  const nextTo = nextEnd === -1 ? text.length : nextEnd;
  const following = text.slice(to + 1, nextTo);
  const shift = following.length + 1;
  return { text: `${text.slice(0, from)}${following}\n${block}${text.slice(nextTo)}`, start: start + shift, end: end + shift };
};

export const indentLines: TextOperation = (state) => mapSelectedLines(state, (lines) => lines.map((l) => `  ${l}`));

export const outdentLines: TextOperation = (state) =>
  mapSelectedLines(state, (lines) => lines.map((l) => l.replace(/^(\t| {1,2})/, '')));

const LATEX_COMMENT = { test: /^\s*%/, strip: (l: string) => l.replace(/^(\s*)%\s?/, '$1'), add: (l: string) => `% ${l}` };
const MARKDOWN_COMMENT = {
  test: /^\s*<!--.*-->\s*$/,
  strip: (l: string) => l.replace(/^(\s*)<!--\s?(.*?)\s?-->\s*$/, '$1$2'),
  add: (l: string) => `<!-- ${l} -->`,
};

export const toggleLineComment = (isLatex: boolean): TextOperation => (state) =>
  mapSelectedLines(state, (lines) => {
    const style = isLatex ? LATEX_COMMENT : MARKDOWN_COMMENT;
    const filled = lines.filter((l) => l.trim());
    if (filled.length > 0 && filled.every((l) => style.test.test(l))) return lines.map(style.strip);
    return lines.map((l) => (l.trim() || lines.length === 1 ? style.add(l) : l));
  });

export const trimTrailingWhitespace: TextOperation = ({ text, start }) => {
  const trim = (t: string) => t.replace(/[ \t]+$/gm, '');
  const caret = Math.min(start, trim(text.slice(0, start)).length);
  return { text: trim(text), start: caret, end: caret };
};
