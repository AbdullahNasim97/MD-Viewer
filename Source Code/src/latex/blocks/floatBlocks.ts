import { parseAlgorithmBlock } from '../parsers/algorithmParser';
import { openedEnvironment, takeEnvironment, takeSource } from '../parsers/environmentParser';
import { parseFigureBlock, parseWrapFigureBlock } from '../parsers/figureParser';
import { parseTableBlock } from '../parsers/tableParser';
import type { FloatIndexItem } from '../types';
import { addSymbol, BlockHandler, ParserState } from './state';

interface Float {
  caption?: string;
  label?: string;
}

function addToIndex(state: ParserState, type: FloatIndexItem['type'], { caption, label }: Float) {
  if (!caption) return;
  const number = state.counters[type];
  const list = type === 'figure' ? state.figuresList : state.tablesList;
  list.push({ id: label || `${type.slice(0, 3)}-${number}`, type, number, caption, page: state.page, lineNumber: state.lineNumber });
}

export const figure: BlockHandler = (line, state) => {
  if (!openedEnvironment(line, ['figure'])) return false;
  const number = ++state.counters.figure;
  const result = parseFigureBlock(takeEnvironment(state, 'figure'), number, state.page, state.lineNumber);
  addSymbol(state, result.label, 'figure', number, result.caption);
  result.subfigures.forEach((sub) => addSymbol(state, sub.label, 'figure', `${number}${sub.subLetter}`, sub.caption));
  addToIndex(state, 'figure', result);
  state.nodes.push(result.node);
  return true;
};

export const wrapFigure: BlockHandler = (line, state) => {
  if (!openedEnvironment(line, ['wrapfigure'])) return false;
  const number = ++state.counters.figure;
  const result = parseWrapFigureBlock(line, takeEnvironment(state, 'wrapfigure'), number, state.page, state.lineNumber);
  addSymbol(state, result.label, 'figure', number, result.caption);
  addToIndex(state, 'figure', result);
  state.nodes.push(result.node);
  return true;
};

export const table: BlockHandler = (line, state) => {
  const env = openedEnvironment(line, ['longtable', 'table', 'tabular', 'tabularx']);
  if (!env) return false;
  const number = ++state.counters.table;
  const result = parseTableBlock(takeSource(state, env), number, state.page, state.lineNumber);
  addSymbol(state, result.label, 'table', number, result.caption);
  addToIndex(state, 'table', result);
  state.nodes.push(result.node);
  return true;
};

export const algorithm: BlockHandler = (line, state) => {
  if (!openedEnvironment(line, ['algorithm'])) return false;
  const number = ++state.counters.algorithm;
  const result = parseAlgorithmBlock(takeEnvironment(state, 'algorithm'), number, state.page, state.lineNumber);
  addSymbol(state, result.label, 'section', number, result.caption);
  state.nodes.push(result.node);
  return true;
};
