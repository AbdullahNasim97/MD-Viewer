import { parseProofBlock, parseTheoremBlock, THEOREM_TYPES } from '../parsers/academicParser';
import { openedEnvironment, takeEnvironment, takeSource } from '../parsers/environmentParser';
import { parseListBlock } from '../parsers/listParser';
import { addNode, addSymbol, BlockHandler } from './state';

export const abstractBlock: BlockHandler = (line, state) => {
  if (!openedEnvironment(line, ['abstract'])) return false;
  state.abstract = takeEnvironment(state, 'abstract');
  addNode(state, { type: 'abstract', content: state.abstract });
  return true;
};

export const quote: BlockHandler = (line, state) => {
  const quoteType = openedEnvironment(line, ['quote', 'quotation']);
  if (quoteType) addNode(state, { type: 'quote', quoteType, content: takeEnvironment(state, quoteType) });
  return Boolean(quoteType);
};

export const verse: BlockHandler = (line, state) => {
  if (!openedEnvironment(line, ['verse'])) return false;
  const content = takeEnvironment(state, 'verse');
  const verseLines = content.split(/\\\\|\n/).map((l) => l.trim()).filter(Boolean);
  addNode(state, { type: 'verse', verseLines, content });
  return true;
};

export const list: BlockHandler = (line, state) => {
  const listType = openedEnvironment(line, ['itemize', 'enumerate', 'description']);
  if (!listType) return false;
  state.nodes.push(parseListBlock(takeSource(state, listType), state.page, state.lineNumber));
  return true;
};

export const theorem: BlockHandler = (line, state) => {
  const type = openedEnvironment(line, THEOREM_TYPES);
  if (!type) return false;
  const number = ++state.counters.theorem;
  const result = parseTheoremBlock(type, line, takeEnvironment(state, type), number, state.page, state.lineNumber);
  addSymbol(state, result.label, 'section', number, result.theoremTitle || type);
  state.nodes.push(result.node);
  return true;
};

export const proof: BlockHandler = (line, state) => {
  if (!openedEnvironment(line, ['proof'])) return false;
  state.nodes.push(parseProofBlock(line, takeEnvironment(state, 'proof'), state.page, state.lineNumber));
  return true;
};
