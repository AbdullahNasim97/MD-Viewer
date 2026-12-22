import type { ParserState } from './state';

/** Outermost first; each level restarts the numbers of those below it */
const LEVELS = ['chapter', 'section', 'subsection', 'subsubsection'] as const;
export type HeadingType = 'part' | (typeof LEVELS)[number];

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const letter = (n: number) => String.fromCharCode(64 + Math.max(1, n));

/** Advances the counters and returns the new number, such as "2.1", "A.1" or "II" */
export function nextNumber({ counters, inAppendix }: ParserState, type: HeadingType): string {
  counters[type]++;
  // Parts divide a document without restarting its chapters
  if (type === 'part') return ROMAN[counters.part] ?? String(counters.part);
  const level = LEVELS.indexOf(type);
  LEVELS.slice(level + 1).forEach((name) => (counters[name] = 0));
  const outermost = counters.chapter > 0 ? 0 : 1;
  return LEVELS.slice(outermost, level + 1).map((name) => (name === inAppendix ? letter(counters[name]) : counters[name])).join('.');
}

/** What is written in front of the title */
export function describeNumber({ inAppendix }: ParserState, type: HeadingType, number: string): string {
  if (type === 'part') return `Part ${number}`;
  if (type === 'chapter') return `${inAppendix ? 'Appendix' : 'Chapter'} ${number}`;
  return type === inAppendix ? `Appendix ${number}:  ` : `${number}  `;
}

/** How far a heading is indented in the table of contents, from 1 */
export function contentsLevel({ counters }: ParserState, type: HeadingType): number {
  if (type === 'part' || type === 'chapter') return 1;
  return LEVELS.indexOf(type) + (counters.chapter > 0 ? 1 : 0);
}
