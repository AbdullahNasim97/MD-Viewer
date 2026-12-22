import React from 'react';

export type LatexNodeType =
  | 'section'
  | 'subsection'
  | 'subsubsection'
  | 'paragraph'
  | 'subparagraph'
  | 'abstract'
  | 'text'
  | 'math'
  | 'figure'
  | 'wrapfigure'
  | 'table'
  | 'list'
  | 'quote'
  | 'verse'
  | 'minipage'
  | 'multicols'
  | 'code'
  | 'rule'
  | 'footnote'
  | 'marginpar'
  | 'theorem'        // amsthm: theorem, lemma, definition, corollary, proposition, example, remark, note
  | 'proof'          // amsthm: proof with Q.E.D. symbol
  | 'algorithm'      // algorithm & algorithmic pseudocode
  | 'pagebreak'      // \newpage, \clearpage, \pagebreak
  | 'frame'          // Beamer presentation slide
  | 'toc'            // Table of contents placeholder
  | 'lof'            // List of figures placeholder
  | 'lot'            // List of tables placeholder
  | 'index'          // Index block
  | 'glossary'       // Glossary block
  | 'diagram'        // Vector drawing / TikZ / Mermaid
  | 'formfield'      // Fillable form field
  | 'changetrack'    // Added / deleted / replaced text
  | 'unsupported'    // Graceful fallback for unrecognized commands
  | 'watermark';

export interface LatexASTNode {
  type: LatexNodeType;
  level?: number;
  title?: string;
  content?: string;
  caption?: string;
  label?: string;
  listItemsParsed?: Array<{ text: string; customLabel?: string; numberStr?: string; children?: LatexASTNode[] }>;
  isOrdered?: boolean;
  listType?: 'itemize' | 'enumerate' | 'description';
  listNestingLevel?: number;
  labelTemplate?: string;
  eqNumber?: number;
  figNumber?: number;
  subfigures?: Array<{
    subLetter: string;
    figNumber: number;
    content: string;
    caption?: string;
    width?: string;
    label?: string;
  }>;
  tableNumber?: number;
  footnoteNumber?: number;
  tableRows?: string[][];
  colSpec?: string;
  tableHeaderRows?: number;
  isLongTable?: boolean;
  align?: 'left' | 'center' | 'right' | 'justify';
  // Theorem & Proof properties (amsthm)
  theoremType?: 'theorem' | 'lemma' | 'definition' | 'corollary' | 'proposition' | 'example' | 'remark' | 'note';
  theoremTitle?: string;
  theoremNumber?: number;
  proofTitle?: string;
  // Algorithm & Pseudocode properties
  algNumber?: number;
  algTitle?: string;
  algLines?: Array<{ lineNumber: number; indent: number; text: string }>;
  // Page number for page breaks and document elements
  pageNumber?: number;
  page?: number;
  // Presentation frame properties
  frameTitle?: string;
  frameSubtitle?: string;
  // Quotes & Verses
  quoteType?: 'quote' | 'quotation';
  verseLines?: string[];
  // Minipage & Multicols
  width?: string;
  floatPos?: string;
  colsCount?: number;
  // Code Listings (lstlisting)
  codeLanguage?: string;
  listingCaption?: string;
  listingNumber?: number;
  // Box & Rule Primitives
  boxType?: 'rule' | 'fbox' | 'fcolorbox' | 'vspace' | 'hrulefill' | 'rotatebox' | 'scalebox' | 'quad' | 'qquad';
  boxColor?: string;
  boxBgColor?: string;
  boxTransform?: string;
  // Unsupported / Unrecognized commands fallback
  unsupportedCommand?: string;
  // Change tracking
  changeType?: 'added' | 'deleted' | 'replaced';
  oldContent?: string;
  // Paragraph indentation control
  isFirstAfterHeading?: boolean;
  numberPrefix?: string;
  // Raw line number for compiler diagnostics and navigation
  lineNumber?: number;
}

export interface SymbolTableEntry {
  key: string;
  type: 'section' | 'figure' | 'table' | 'equation' | 'footnote';
  number: string | number;
  title?: string;
  page?: number;
  lineNumber?: number;
}

export interface CitationEntry {
  key: string;
  number: number;
  text: string;
  author?: string;
  year?: string;
  title?: string;
  journal?: string;
  lineNumber?: number;
}

export interface CompilerDiagnostic {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  line: number;
  column?: number;
  rule?: string;
}

export interface DocumentGeometry {
  paperSize: 'letter' | 'a4';
  columns: 1 | 2;
  lineSpacing: 1.0 | 1.5 | 2.0;
  parIndent: string;
  parSkip: string;
  fontScale: '10pt' | '11pt' | '12pt';
  hasWatermark?: boolean;
  watermarkText?: string;
}

export interface TOCItem {
  id: string;
  title: string;
  level: number;
  numberPrefix: string;
  page?: number;
  lineNumber?: number;
}

export interface FloatIndexItem {
  id: string;
  type: 'figure' | 'table';
  number: number;
  caption: string;
  page?: number;
  lineNumber?: number;
}

export interface ParsedLatexDocument {
  title: string;
  authors: string[];
  affiliations: string[];
  date: string;
  abstract: string;
  keywords: string[];
  hasMaketitle: boolean;
  isBeamer: boolean;
  geometry: DocumentGeometry;
  nodes: LatexASTNode[];
  references: CitationEntry[];
  symbolTable: Map<string, SymbolTableEntry>;
  tocItems: TOCItem[];
  figuresList: FloatIndexItem[];
  tablesList: FloatIndexItem[];
  footnotes: Array<{ number: number; text: string; page?: number; lineNumber?: number }>;
  marginNotes: Array<{ text: string; lineNumber?: number }>;
  indexEntries: string[];
  acronyms: Map<string, { short: string; long: string; used: boolean }>;
  diagnostics: CompilerDiagnostic[];
}
