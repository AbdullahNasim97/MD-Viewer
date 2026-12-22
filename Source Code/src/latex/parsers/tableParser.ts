import { readMandatoryArg, readOptionalArg } from '../inline/braces';
import type { LatexASTNode } from '../types';
import { extractArg } from './environmentParser';

export interface ParsedTableResult {
  node: LatexASTNode;
  caption?: string;
  label?: string;
}

const TABULAR_RE = /\\begin\{(tabular\*?|tabularx|longtable)\}/;
const RULES_RE =
  /\\(?:hline|toprule|midrule|bottomrule|endhead|endfirsthead|endfoot|endlastfoot|centering)\b|\\(?:cline|cmidrule)(?:\([^)]*\))?\{[^}]+\}/g;

/** Splits a table's environment into its column specification and its rows */
function readTabular(source: string): { colSpec: string; body: string } {
  const begin = source.match(TABULAR_RE);
  if (!begin) return { colSpec: '', body: '' };
  let position = begin.index! + begin[0].length;
  position = readOptionalArg(source, position)?.end ?? position;
  // tabular* and tabularx take a width before the columns
  if (/\*|x/.test(begin[1])) position = readMandatoryArg(source, position)?.end ?? position;
  const spec = readMandatoryArg(source, position);
  const start = spec?.end ?? position;
  const end = source.lastIndexOf(`\\end{${begin[1]}}`);
  return { colSpec: spec?.content.trim() ?? '', body: source.slice(start, end === -1 ? undefined : end) };
}

/** Parses the source of a table, tabular, tabularx or longtable environment */
export function parseTableBlock(source: string, tableNumber: number, page: number, lineNumber: number): ParsedTableResult {
  const caption = extractArg(source, 'caption');
  const label = source.match(/\\label\{([^}]+)\}/)?.[1].trim();
  const { colSpec, body } = readTabular(source);
  const tableRows = body
    .split('\\\\')
    .map((row) => row.replace(/^\s*\[[^\]]*\]/, '').replace(RULES_RE, '').trim())
    .filter((row) => row && !row.startsWith('\\caption') && !row.startsWith('\\label'))
    .map((row) => row.split(/(?<!\\)&/).map((cell) => cell.trim()));

  const isLongTable = source.includes('\\begin{longtable}');
  return { node: { type: 'table', isLongTable, caption, label, colSpec, tableNumber, tableRows, page, lineNumber }, caption, label };
}
