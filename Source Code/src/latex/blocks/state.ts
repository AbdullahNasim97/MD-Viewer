import type { FrontMatter } from '../parsers/frontMatterParser';
import type { LatexASTNode, ParsedLatexDocument, SymbolTableEntry } from '../types';

export type TextAlign = NonNullable<LatexASTNode['align']>;

type Collected = Pick<
  ParsedLatexDocument,
  'nodes' | 'references' | 'symbolTable' | 'tocItems' | 'figuresList' | 'tablesList' | 'footnotes' | 'marginNotes' | 'indexEntries'
>;

/** Everything the block handlers read and collect while walking through a document */
export interface ParserState extends Collected {
  lines: string[];
  /** Current line, 0-based; handlers move it past the lines they use */
  index: number;
  /** 1-based source line where the current block starts */
  lineNumber: number;
  page: number;
  counters: Record<'part' | 'chapter' | 'section' | 'subsection' | 'subsubsection' | 'equation' | 'figure' | 'table' | 'footnote' | 'theorem' | 'algorithm' | 'listing', number>;
  frontMatter: FrontMatter;
  abstract: string;
  /** The heading that carries the letters once the appendix starts */
  inAppendix: 'chapter' | 'section' | null;
  afterHeading: boolean;
  paragraphBreak: boolean;
  alignStack: TextAlign[];
}

/** Handles the block starting on `line`; false when it is not that kind of block */
export type BlockHandler = (line: string, state: ParserState) => boolean;

export const createState = (lines: string[], frontMatter: FrontMatter, abstract: string): ParserState => ({
  lines,
  index: 0,
  lineNumber: 1,
  page: 1,
  counters: { part: 0, chapter: 0, section: 0, subsection: 0, subsubsection: 0, equation: 0, figure: 0, table: 0, footnote: 0, theorem: 0, algorithm: 0, listing: 0 },
  frontMatter,
  abstract,
  inAppendix: null,
  afterHeading: false,
  paragraphBreak: false,
  alignStack: [],
  nodes: [],
  references: [],
  symbolTable: new Map(),
  tocItems: [],
  figuresList: [],
  tablesList: [],
  footnotes: [],
  marginNotes: [],
  indexEntries: [],
});

export function addNode(state: ParserState, node: LatexASTNode) {
  state.nodes.push({ page: state.page, lineNumber: state.lineNumber, ...node });
}

export function addSymbol(
  state: ParserState,
  label: string | undefined,
  type: SymbolTableEntry['type'],
  number: string | number,
  title?: string
) {
  if (label) state.symbolTable.set(label, { key: label, type, number, title, page: state.page, lineNumber: state.lineNumber });
}

export const findLabel = (text: string) => text.match(/\\label\{([^}]+)\}/)?.[1].trim();
export const removeLabels = (text: string) => text.replace(/\\label\{[^}]+\}/g, '').trim();
