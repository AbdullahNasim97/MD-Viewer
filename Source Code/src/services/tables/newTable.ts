import type { Alignment } from './types';

export interface NewTable {
  rows: number;
  columns: number;
  alignment: Alignment;
  hasHeader: boolean;
}

const SEPARATORS: Record<Alignment, string> = { left: ':---', center: ':---:', right: '---:' };
const times = <T>(count: number, make: (index: number) => T) => Array.from({ length: count }, (_, i) => make(i));

/** Markdown for a new table. Markdown always needs a header row, so without one it is left empty. */
export function newMarkdownTable({ rows, columns, alignment, hasHeader }: NewTable): string {
  const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
  return [
    row(times(columns, (c) => (hasHeader ? `Header ${c + 1}` : ' '))),
    row(times(columns, () => SEPARATORS[alignment])),
    ...times(rows, () => row(times(columns, () => ' '))),
  ].join('\n');
}

export function newLatexTable({ rows, columns, alignment, hasHeader }: NewTable): string {
  const row = (cells: string[]) => `    ${cells.join(' & ')} \\\\`;
  return [
    '\\begin{table}[htbp]',
    '  \\centering',
    '  \\caption{Caption}',
    '  \\label{tab:table}',
    `  \\begin{tabular}{${alignment[0].repeat(columns)}}`,
    '    \\hline',
    ...(hasHeader ? [row(times(columns, (c) => `Header ${c + 1}`)), '    \\hline'] : []),
    ...times(rows, (r) => row(times(columns, (c) => `Cell ${r + 1}.${c + 1}`))),
    '    \\hline',
    '  \\end{tabular}',
    '\\end{table}',
  ].join('\n');
}
