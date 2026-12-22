import type { LatexASTNode } from './nodeTypes';

export * from './nodeTypes';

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
