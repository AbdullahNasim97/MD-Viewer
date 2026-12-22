import type { Alignment, Side, TableEditor } from './types';

const SEPARATORS: Record<Alignment, string> = { left: ':---', center: ':---:', right: '---:' };

const isRow = (line: string) => line.includes('|');
const isSeparator = (line: string) => /^[\s|:-]+$/.test(line) && line.includes('-') && line.includes('|');

/** Splits on pipes that are neither escaped nor inside inline code */
function parseCells(line: string): string[] {
  const inner = line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '');
  return (inner.match(/(?:\\.|`[^`]*`|[^|\\])+|(?<=\|)(?=\|)|^(?=\|)|(?<=\|)$/g) ?? ['']).map((cell) => cell.trim());
}
const buildRow = (cells: string[]) => `| ${cells.join(' | ')} |`;

/** The Markdown table around a position, or null outside one */
export function markdownTableAt(text: string, position: number): TableEditor | null {
  const lines = text.split('\n');
  const lineIndex = text.slice(0, position).split('\n').length - 1;
  if (!isRow(lines[lineIndex])) return null;

  let first = lineIndex;
  while (first > 0 && isRow(lines[first - 1])) first--;
  let last = lineIndex;
  while (last < lines.length - 1 && isRow(lines[last + 1])) last++;
  if (last === first || !isSeparator(lines[first + 1])) return null;

  const rows = lines.slice(first, last + 1).map(parseCells);
  const row = lineIndex - first;
  const width = rows[0].length;
  const lineStart = text.lastIndexOf('\n', position - 1) + 1;
  const beforeCaret = text.slice(lineStart, position);
  const pipes = beforeCaret.match(/(?<!\\)\|/g)?.length ?? 0;
  const column = Math.min(Math.max(0, lines[lineIndex].trim().startsWith('|') ? pipes - 1 : pipes), width - 1);

  const write = (next: string[][]) => [...lines.slice(0, first), ...next.map(buildRow), ...lines.slice(last + 1)].join('\n');
  const deleteTable = () => [...lines.slice(0, first), ...lines.slice(last + 1)].join('\n');
  const padded = (cells: string[], isSeparatorRow: boolean) =>
    [...cells, ...Array(Math.max(0, width - cells.length)).fill(isSeparatorRow ? '---' : '')] as string[];

  return {
    insertRow: (side: Side) => {
      // Rows can only go below the header and its separator
      const at = Math.max(2, side === 'before' ? row : row + 1);
      return write([...rows.slice(0, at), Array(width).fill(' '), ...rows.slice(at)]);
    },
    insertColumn: (side) => {
      const at = side === 'before' ? column : column + 1;
      return write(rows.map((cells, i) => padded(cells, i === 1).toSpliced(at, 0, i === 1 ? '---' : i === 0 ? 'Header' : ' ')));
    },
    deleteRow: () => (row < 2 ? null : write(rows.toSpliced(row, 1))),
    deleteColumn: () => (width === 1 ? deleteTable() : write(rows.map((cells, i) => padded(cells, i === 1).toSpliced(column, 1)))),
    deleteTable,
    align: (alignment) => write(rows.map((cells, i) => (i === 1 ? padded(cells, true).with(column, SEPARATORS[alignment]) : cells))),
  };
}
