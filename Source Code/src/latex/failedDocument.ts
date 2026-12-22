import type { DocumentGeometry, ParsedLatexDocument } from './types';

const DEFAULT_GEOMETRY: DocumentGeometry = {
  paperSize: 'letter', columns: 1, lineSpacing: 1.0, parIndent: '1.5em', parSkip: '0pt', fontScale: '11pt',
};

/** Shown instead of a crash while a document is in a state the parser cannot read */
export function failedDocument(error: unknown): ParsedLatexDocument {
  const message = `This document could not be read: ${error instanceof Error ? error.message : 'unknown error'}`;
  return {
    title: '', authors: [], affiliations: [], date: '', keywords: [], abstract: '', geometry: DEFAULT_GEOMETRY,
    nodes: [{ type: 'text', content: message, lineNumber: 1 }],
    references: [], symbolTable: new Map(), tocItems: [], figuresList: [], tablesList: [], footnotes: [], marginNotes: [],
    hasMaketitle: false, isBeamer: false, indexEntries: [], acronyms: new Map(),
    diagnostics: [{ id: 'fatal', type: 'error', line: 1, message }],
  };
}
