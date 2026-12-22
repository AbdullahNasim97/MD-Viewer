import { algorithm, figure, table, wrapFigure } from './blocks/floatBlocks';
import { beamerFrame, codeListing, columns, diagram, marginNote, minipage } from './blocks/layoutBlocks';
import { displayMath } from './blocks/mathBlocks';
import { attachLabel, collectMetadata } from './blocks/metadata';
import { addText, makeTitle } from './blocks/paragraphs';
import { BlockHandler, createState, ParserState } from './blocks/state';
import { documentFlow, generatedList, runInHeading, sectionHeading } from './blocks/structureBlocks';
import { abstractBlock, list, proof, quote, theorem, verse } from './blocks/textBlocks';
import { findProblems } from './diagnostics';
import { processThebibliographyLine, scanBibtexEntries } from './parsers/bibtexParser';
import { extractBlock } from './parsers/environmentParser';
import { extractFrontMatter } from './parsers/frontMatterParser';
import { preprocess } from './preprocess';
import type { DocumentGeometry, ParsedLatexDocument } from './types';

/** Tried in order; a line that none of them handles is running text */
const HANDLERS: BlockHandler[] = [
  generatedList, beamerFrame, documentFlow, abstractBlock, sectionHeading, runInHeading,
  displayMath, figure, wrapFigure, table, diagram, minipage, columns, verse, list, marginNote,
  theorem, proof, algorithm, quote, makeTitle,
];

function parseBody(state: ParserState) {
  let inDocument = false;
  let inBibliography = false;

  for (; state.index < state.lines.length; state.index++) {
    const line = state.lines[state.index].trim();
    state.lineNumber = state.index + 1;

    if (!line) {
      state.paragraphBreak = true;
    } else if (line.includes('\\begin{document}')) {
      inDocument = true;
    } else if (line.includes('\\end{document}')) {
      return;
    } else if (/\\(?:begin|end)\{thebibliography\}/.test(line)) {
      inBibliography = line.includes('\\begin{thebibliography}');
    } else if (inBibliography) {
      processThebibliographyLine(line, state.lineNumber, state.references, state.symbolTable);
    } else if (inDocument || line.startsWith('\\section') || line.startsWith('\\begin{frame}')) {
      // Code is taken as it is, before footnotes and other commands are read
      if (codeListing(line, state)) continue;
      const text = collectMetadata(line, state).trim();
      const isHandled = !text || attachLabel(text, state) || HANDLERS.some((handle) => handle(text, state));
      if (!isHandled) addText(state, text);
    }
  }
}

function findAcronyms(text: string): ParsedLatexDocument['acronyms'] {
  const definitions = text.matchAll(/\\newacronym\{([^}]+)\}\{([^}]+)\}\{([^}]+)\}/g);
  return new Map(Array.from(definitions, ([, id, short, long]) => [id.trim(), { short: short.trim(), long: long.trim(), used: false }]));
}

function compile(source: string): ParsedLatexDocument {
  // Both steps keep line breaks, so line numbers still match the source
  const { text: expanded, geometry } = preprocess(source);
  const { text, frontMatter } = extractFrontMatter(expanded);
  const state = createState(text.split('\n'), frontMatter, frontMatter.abstract || extractBlock(text, 'abstract'));
  scanBibtexEntries(text, state.references, state.symbolTable);
  parseBody(state);

  const { nodes, references, symbolTable, tocItems, figuresList, tablesList, footnotes, marginNotes, abstract } = state;
  const { title, authors, affiliations, date, keywords } = frontMatter;
  return {
    title, authors, affiliations, date, keywords, abstract, geometry,
    nodes, references, symbolTable, tocItems, figuresList, tablesList, footnotes, marginNotes,
    hasMaketitle: /\\maketitle(?![a-zA-Z])/.test(text),
    isBeamer: /\\documentclass(\[[^\]]*\])?\{beamer\}/i.test(text),
    indexEntries: state.indexEntries.sort(),
    acronyms: findAcronyms(text),
    diagnostics: findProblems(source, state),
  };
}

const DEFAULT_GEOMETRY: DocumentGeometry = {
  paperSize: 'letter', columns: 1, lineSpacing: 1.0, parIndent: '1.5em', parSkip: '0pt', fontScale: '11pt',
};

/** Shown instead of a crash while a document is in a state the parser cannot read */
function failedDocument(error: unknown): ParsedLatexDocument {
  const message = `This document could not be read: ${error instanceof Error ? error.message : 'unknown error'}`;
  return {
    title: '', authors: [], affiliations: [], date: '', keywords: [], abstract: '', geometry: DEFAULT_GEOMETRY,
    nodes: [{ type: 'text', content: message, lineNumber: 1 }],
    references: [], symbolTable: new Map(), tocItems: [], figuresList: [], tablesList: [], footnotes: [], marginNotes: [],
    hasMaketitle: false, isBeamer: false, indexEntries: [], acronyms: new Map(),
    diagnostics: [{ id: 'fatal', type: 'error', line: 1, message }],
  };
}

export const latexParser = {
  parse(source: string): ParsedLatexDocument {
    try {
      return compile(source);
    } catch (error) {
      return failedDocument(error);
    }
  },
};
