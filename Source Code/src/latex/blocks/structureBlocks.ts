import type { LatexNodeType } from '../types';
import { addNode, BlockHandler } from './state';

const GENERATED_LISTS: Record<string, LatexNodeType> = {
  tableofcontents: 'toc',
  listoffigures: 'lof',
  listoftables: 'lot',
  printindex: 'index',
  printglossary: 'glossary',
};

export const generatedList: BlockHandler = (line, state) => {
  const command = Object.keys(GENERATED_LISTS).find((name) => line.includes(`\\${name}`));
  if (command) addNode(state, { type: GENERATED_LISTS[command] });
  return Boolean(command);
};

export const documentFlow: BlockHandler = (line, state) => {
  if (/^\\appendix(?:\s|$)/.test(line)) {
    // Chapters become the appendices of a book or thesis, sections those of an article
    state.inAppendix = state.counters.chapter > 0 ? 'chapter' : 'section';
    Object.assign(state.counters, { chapter: 0, section: 0, subsection: 0, subsubsection: 0 });
    return true;
  }
  if (!/^\\(?:newpage|clearpage|pagebreak)$/.test(line)) return false;
  state.page++;
  addNode(state, { type: 'pagebreak', pageNumber: state.page });
  return true;
};
