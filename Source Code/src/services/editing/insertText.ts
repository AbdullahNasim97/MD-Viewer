import type { TextOperation } from './lineOperations';

/** Line breaks to add so that a blank line separates two pieces of text */
const gap = (breaks: number) => '\n'.repeat(Math.max(0, 2 - breaks));

/**
 * Replaces the selection. Text of several lines, such as a table, is a block of
 * its own: without blank lines around it, Markdown would run it into its neighbours.
 */
export const insertText = (inserted: string): TextOperation => ({ text, start, end }) => {
  const before = text.slice(0, start);
  const after = text.slice(end);
  const block = inserted.replace(/^\n+|\n+$/g, '');
  if (!block.includes('\n')) return { text: before + inserted + after, start: start + inserted.length, end: start + inserted.length };

  const lead = before.trim() ? gap(before.match(/\n*$/)![0].length) : '';
  const caret = start + lead.length + block.length;
  return { text: before + lead + block + gap(after.match(/^\n*/)![0].length) + after, start: caret, end: caret };
};
