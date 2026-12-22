export type LatexNodeType =
  | 'part' | 'chapter' | 'section' | 'subsection' | 'subsubsection' | 'paragraph' | 'subparagraph'
  | 'abstract' | 'text' | 'list' | 'quote' | 'verse' | 'marginpar'
  | 'math' | 'theorem' | 'proof' | 'algorithm' | 'code' | 'diagram'
  | 'figure' | 'wrapfigure' | 'table' | 'minipage' | 'multicols'
  | 'pagebreak' | 'frame'
  // Lists that the document asks LaTeX to generate
  | 'toc' | 'lof' | 'lot' | 'index' | 'glossary';

export interface LatexListItem {
  text: string;
  customLabel?: string;
  numberStr?: string;
  children?: LatexASTNode[];
}

export interface LatexSubfigure {
  subLetter: string;
  figNumber: number;
  content: string;
  caption?: string;
  width?: string;
  label?: string;
}

export type TheoremType = 'theorem' | 'lemma' | 'definition' | 'corollary' | 'proposition' | 'example' | 'remark' | 'note';

/** One block of the document. Which of the fields are set depends on its type. */
export interface LatexASTNode {
  type: LatexNodeType;
  title?: string;
  content?: string;
  caption?: string;
  label?: string;
  align?: 'left' | 'center' | 'right' | 'justify';
  width?: string;
  /** Page the block is on, and the source line it starts at */
  page?: number;
  lineNumber?: number;
  // Headings and paragraphs
  numberPrefix?: string;
  isFirstAfterHeading?: boolean;
  // Lists, quotes and verses
  listItemsParsed?: LatexListItem[];
  isOrdered?: boolean;
  listType?: 'itemize' | 'enumerate' | 'description';
  labelTemplate?: string;
  quoteType?: 'quote' | 'quotation';
  verseLines?: string[];
  // Math, theorems and algorithms
  eqNumber?: number;
  theoremType?: TheoremType;
  theoremTitle?: string;
  theoremNumber?: number;
  proofTitle?: string;
  algNumber?: number;
  algTitle?: string;
  algLines?: { lineNumber: number; indent: number; text: string }[];
  // Figures and tables
  figNumber?: number;
  subfigures?: LatexSubfigure[];
  floatPos?: string;
  tableNumber?: number;
  tableRows?: string[][];
  colSpec?: string;
  isLongTable?: boolean;
  // Code listings
  codeLanguage?: string;
  listingCaption?: string;
  listingNumber?: number;
  // Layout: page breaks, columns and slides
  pageNumber?: number;
  colsCount?: number;
  frameTitle?: string;
  frameSubtitle?: string;
}
