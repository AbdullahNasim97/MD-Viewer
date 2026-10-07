import { LatexASTNode } from '../types';
import { extractArg } from './environmentParser';

export interface ParsedTableResult {
  node: LatexASTNode;
  caption?: string;
  label?: string;
}

/**
 * Parses LaTeX table, tabular, and longtable environments.
 * Extracts column specifications, row structures, captions, and cross-reference labels.
 */
export const parseTableBlock = (
  rawHeaderLine: string,
  tableBody: string,
  tableNumber: number,
  pageNumber: number,
  lineNumber: number
): ParsedTableResult => {
  const isLongTable = rawHeaderLine.includes('\\begin{longtable}');
  const caption = extractArg(tableBody, 'caption');
  const labelMatch = tableBody.match(/\\label\{([^}]+)\}/);
  const label = labelMatch ? labelMatch[1].trim() : undefined;

  // Extract column specification, e.g. {|l|c|r|}
  const colSpecMatch = (rawHeaderLine + tableBody).match(/\\begin\{(?:tabular|longtable)\}(?:\[[^\]]*\])?\{([^}]+)\}/);
  const colSpec = colSpecMatch ? colSpecMatch[1].trim() : '';

  // Extract rows
  const tabularMatch = tableBody.match(/\\begin\{tabular\}(?:\[[^\]]*\])?\{[^}]+\}([\s\S]*?)\\end\{tabular\}/);
  const tabularContent = tabularMatch ? tabularMatch[1] : tableBody;

  const rows = tabularContent
    .split(/\\\\/)
    .map((r) =>
      r
        .replace(/\\hline|\\toprule|\\midrule|\\bottomrule|\\cline\{[^}]+\}|\\endhead|\\endfirsthead|\\endfoot|\\endlastfoot/g, '')
        .trim()
    )
    .filter((r) => r.length > 0 && !r.startsWith('\\caption') && !r.startsWith('\\label'))
    .map((r) => r.split('&').map((cell) => cell.trim()));

  const node: LatexASTNode = {
    type: 'table',
    isLongTable,
    caption,
    label,
    colSpec,
    tableNumber,
    tableRows: rows,
    page: pageNumber,
    lineNumber,
  };

  return { node, caption, label };
};
