import { latexHeadingId } from '../../utils/slug';
import { readMandatoryArg, readOptionalArg } from '../inline/braces';
import { contentsLevel, describeNumber, HeadingType, nextNumber } from './headingNumbers';
import { addText } from './paragraphs';
import { addNode, addSymbol, BlockHandler, findLabel, removeLabels } from './state';

export const sectionHeading: BlockHandler = (line, state) => {
  const match = line.match(/\\(part|chapter|section|subsection|subsubsection)(\*?)(?=\s*[[{])/);
  if (!match) return false;
  const start = match.index! + match[0].length;
  const title = readMandatoryArg(line, readOptionalArg(line, start)?.end ?? start);
  if (!title) return false;

  const type = match[1] as HeadingType;
  const text = title.content.trim();
  const number = match[2] ? '' : nextNumber(state, type);
  const numberPrefix = number && describeNumber(state, type, number);
  const nextLine = state.lines[state.index + 1]?.trim() ?? '';
  const label = findLabel(line) ?? (nextLine.startsWith('\\label') ? findLabel(nextLine) : undefined);

  state.tocItems.push({
    id: latexHeadingId(state.lineNumber),
    title: text,
    level: contentsLevel(state, type),
    numberPrefix: type === 'chapter' ? number : numberPrefix.trim(),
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
