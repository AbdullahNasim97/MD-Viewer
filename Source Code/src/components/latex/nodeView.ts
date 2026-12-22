import type { LatexASTNode, ParsedLatexDocument } from '../../latex/types';

/** What every block of the LaTeX preview is given */
export interface NodeViewProps {
  el: LatexASTNode;
  /** Element ID that references and contents lists jump to */
  id: string;
  doc: ParsedLatexDocument;
  draftMode: boolean;
  documentPath?: string;
  onJumpToLine: (line?: number) => void;
}

/** Ties a block to its source line: used to sync scrolling, and a double click opens that line */
export const sourceProps = ({ el, onJumpToLine }: Pick<NodeViewProps, 'el' | 'onJumpToLine'>) => ({
  'data-line': el.lineNumber,
  onDoubleClick: () => onJumpToLine(el.lineNumber),
});

export function nodeId({ label, figNumber, tableNumber }: LatexASTNode, index: number): string {
  if (label) return label;
  if (figNumber) return `fig-${figNumber}`;
  return tableNumber ? `tab-${tableNumber}` : `node-${index}`;
}
