import type { Side, TableEditor } from './types';

const BEGIN_RE = /\\begin\{(tabular\*?|tabularx|longtable)\}(?:\[[^\]]*\])?/g;
/** Rules and spacing that sit above a row's first cell */
const LEAD_RE = /^(?:\s|\[[^\]]*\]|\\(?:hline|toprule|midrule|bottomrule)\b|\\(?:cline|cmidrule)(?:\([^)]*\))?\{[^}]*\})*/;
const COLUMN_RE = /[@!><]\{(?:[^{}]|\{[^{}]*\})*\}|[pmbw]\{[^}]*\}|[A-Za-z]|\||\s+|./g;
const isColumn = (token: string) => /^(?:[pmbw]\{|[A-Za-z]$)/.test(token);
const splitCells = (row: string) => row.split(/(?<!\\)&/);

/** End of the brace group that opens at `open` */
function groupEnd(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '\\') i++;
    else if (text[i] === '{') depth++;
    else if (text[i] === '}' && --depth === 0) return i;
  }
  return -1;
}

/** The LaTeX tabular around a position, or null outside one */
export function latexTableAt(text: string, position: number): TableEditor | null {
  const begin = Array.from(text.slice(0, position).matchAll(BEGIN_RE)).pop();
  if (!begin) return null;
  const endTag = `\\end{${begin[1]}}`;
  const bodyEnd = text.indexOf(endTag, begin.index);
  if (bodyEnd === -1 || bodyEnd < position) return null;

  // tabular* and tabularx take a width before the column specification
  let specOpen = begin.index + begin[0].length;
  if (begin[1] === 'tabular*' || begin[1] === 'tabularx') specOpen = groupEnd(text, specOpen) + 1;
  const specClose = groupEnd(text, specOpen);
  if (specClose === -1 || position <= specClose) return null;

  const spec: string[] = text.slice(specOpen + 1, specClose).match(COLUMN_RE) ?? [];
  const chunks = text.slice(specClose + 1, bodyEnd).split('\\\\');
  const rows = chunks.map((chunk) => {
    const lead = chunk.match(LEAD_RE)![0];
    return { lead, cells: splitCells(chunk.slice(lead.length)) };
  });
  const beforeCaret = text.slice(specClose + 1, position).split('\\\\');
  const row = beforeCaret.length - 1;
  const column = splitCells(beforeCaret[row]).length - 1;
  const isBlank = (i: number) => rows[i].cells.length === 1 && !rows[i].cells[0].trim();
  const specIndex = (n: number) => spec.flatMap((token, i) => (isColumn(token) ? [i] : []))[n] ?? spec.length;

  const write = (nextSpec: string[], next: typeof rows) =>
    text.slice(0, specOpen + 1) + nextSpec.join('') + text.slice(specClose, specClose + 1) +
    next.map((r) => r.lead + r.cells.join('&')).join('\\\\') + text.slice(bodyEnd);
  const mapCells = (map: (cells: string[]) => string[]) => rows.map((r, i) => (isBlank(i) ? r : { ...r, cells: map(r.cells) }));
  const width = Math.max(...rows.map((r) => r.cells.length));

  return {
    insertRow: (side: Side) => {
      const at = side === 'before' || isBlank(row) ? row : row + 1;
      const empty = { lead: '\n  ', cells: Array(width).fill('  ') as string[] };
      return write(spec, rows.toSpliced(at, 0, empty));
    },
    insertColumn: (side) => {
      const at = side === 'before' ? column : column + 1;
      const inSpec = side === 'before' ? specIndex(column) : specIndex(column) + 1;
      return write(spec.toSpliced(inSpec, 0, 'c'), mapCells((cells) => cells.toSpliced(at, 0, '  ')));
    },
    deleteRow: () => (isBlank(row) ? null : write(spec, rows.toSpliced(row, 1))),
    deleteColumn: () => (width === 1 ? null : write(spec.toSpliced(specIndex(column), 1), mapCells((cells) => cells.toSpliced(column, 1)))),
    deleteTable: () => text.slice(0, begin.index) + text.slice(bodyEnd + endTag.length),
    align: (alignment) => write(spec.with(specIndex(column), alignment[0]), rows),
  };
}
