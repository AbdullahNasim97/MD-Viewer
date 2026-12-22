import { isLatexDocument } from '../../utils/formatDetector';
import type { ReferenceStyle } from './types';

export const TABLE_HEADER_RE = /^\|\s*(?:Ref|Key|ID|#)\s*\|\s*(?:Authors?|Citation)\b.*\|\s*$/im;

const CLASS_STYLES: [RegExp, ReferenceStyle][] = [
  [/IEEEtran/, 'ieee'],
  [/acmart/, 'acm'],
  [/apa[67]/, 'apa7'],
  [/sn-jnl/, 'nature'],
  [/elsarticle/, 'elsevier'],
];

/** The reference style that fits the document's class, or its existing Markdown references */
export function detectStyle(content: string, name?: string): ReferenceStyle {
  if (!isLatexDocument({ name, content })) return TABLE_HEADER_RE.test(content) ? 'table' : 'footnote';
  const documentClass = content.match(/\\documentclass(?:\[[^\]]*\])?\{([^}]+)\}/)?.[1] ?? '';
  return CLASS_STYLES.find(([pattern]) => pattern.test(documentClass))?.[1] ?? 'plain';
}

/** The marker placed in the text */
export function formatCitation(key: string, style: ReferenceStyle): string {
  if (style === 'footnote') return `[^${key}]`;
  if (style === 'table') return `[${key}]`;
  return style === 'apa7' || style === 'elsevier' ? `\\citep{${key}}` : `\\cite{${key}}`;
}

/** Citation key such as smith2024, or the next free number in Markdown */
export function suggestKey(authors: string, year: string, style: ReferenceStyle, used: string[]): string {
  const isMarkdown = style === 'footnote' || style === 'table';
  const surname = authors.split(/,|&|\band\b/)[0].trim().split(/\s+/).pop() ?? '';
  const base = surname.normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  if (isMarkdown || !base) {
    const prefix = isMarkdown ? '' : 'ref';
    let number = 1;
    while (used.includes(`${prefix}${number}`)) number++;
    return `${prefix}${number}`;
  }
  const key = `${base}${year}`;
  if (!used.includes(key)) return key;
  const suffix = 'bcdefghijklmnopqrstuvwxyz'.split('').find((letter) => !used.includes(key + letter));
  return key + (suffix ?? used.length);
}
