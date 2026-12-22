import { latexHeadingId } from '../../utils/markdownStructure';
import { readMandatoryArg, readOptionalArg } from '../inline/braces';
import type { LatexNodeType } from '../types';
import { addText } from './paragraphs';
import { addNode, addSymbol, BlockHandler, findLabel, ParserState, removeLabels } from './state';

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
    state.inAppendix = true;
    Object.assign(state.counters, { section: 0, subsection: 0, subsubsection: 0 });
    return true;
  }
  if (!/^\\(?:newpage|clearpage|pagebreak)$/.test(line)) return false;
  state.page++;
  addNode(state, { type: 'pagebreak', pageNumber: state.page });
  return true;
};

const LEVELS = ['section', 'subsection', 'subsubsection'] as const;

/** Advances the counters and returns the new number, such as "2.1" or "A.1" */
function nextNumber({ counters, inAppendix }: ParserState, level: number): string {
  counters[LEVELS[level]]++;
  LEVELS.slice(level + 1).forEach((name) => (counters[name] = 0));
  const section = inAppendix ? String.fromCharCode(64 + Math.max(1, counters.section)) : counters.section;
  return [section, counters.subsection, counters.subsubsection].slice(0, level + 1).join('.');
}

export const sectionHeading: BlockHandler = (line, state) => {
  const match = line.match(/\\(section|subsection|subsubsection)(\*?)(?=\s*[[{])/);
  if (!match) return false;
  const start = match.index! + match[0].length;
  const title = readMandatoryArg(line, readOptionalArg(line, start)?.end ?? start);
  if (!title) return false;

  const type = match[1] as (typeof LEVELS)[number];
  const level = LEVELS.indexOf(type);
  const text = title.content.trim();
  const number = match[2] ? '' : nextNumber(state, level);
  const isAppendixSection = number && state.inAppendix && level === 0;
  const numberPrefix = isAppendixSection ? `Appendix ${number}:  ` : number && `${number}  `;
  const nextLine = state.lines[state.index + 1]?.trim() ?? '';
  const label = findLabel(line) ?? (nextLine.startsWith('\\label') ? findLabel(nextLine) : undefined);

  state.tocItems.push({
    id: latexHeadingId(text, `sec-${state.nodes.length}`),
    title: text,
    level: level + 1,
    numberPrefix: numberPrefix.trim(),
    page: state.page,
    lineNumber: state.lineNumber,
  });
  addSymbol(state, label, 'section', number, text);
  addNode(state, { type, title: text, numberPrefix, label });
  state.afterHeading = true;
  addText(state, removeLabels(line.slice(title.end)));
  return true;
};

/** \paragraph{Title} text: the title runs into the text that follows it */
export const runInHeading: BlockHandler = (line, state) => {
  const match = line.match(/\\(paragraph|subparagraph)\*?(?=\s*\{)/);
  const title = match && readMandatoryArg(line, match.index! + match[0].length);
  if (!title) return false;
  let content = removeLabels(line.slice(title.end));
  const nextLine = state.lines[state.index + 1]?.trim();
  if (!content && nextLine && !nextLine.startsWith('\\')) {
    state.index++;
    content = nextLine;
  }
  addNode(state, { type: match[1] as 'paragraph' | 'subparagraph', title: title.content.trim(), content, label: findLabel(line) });
  return true;
};
