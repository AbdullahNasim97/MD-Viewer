import { addNode, addSymbol, BlockHandler, findLabel, removeLabels } from './state';

/** Display environments and what KaTeX calls them inside display math */
const ENVIRONMENTS: Record<string, [open: string, close: string]> = {
  equation: ['', ''],
  displaymath: ['', ''],
  align: ['\\begin{aligned}', '\\end{aligned}'],
  gather: ['\\begin{gathered}', '\\end{gathered}'],
  multline: ['\\begin{gathered}', '\\end{gathered}'],
  alignat: ['\\begin{alignedat}', '\\end{alignedat}'],
  eqnarray: ['\\begin{array}{rcl}', '\\end{array}'],
};
const BEGIN_RE = new RegExp(`\\\\begin\\{(${Object.keys(ENVIRONMENTS).join('|')})(\\*?)\\}`);

export const displayMath: BlockHandler = (line, state) => {
  const begin = line.match(BEGIN_RE);
  const delimiter = ['$$', '\\['].find((d) => line.startsWith(d));
  if (!begin && !delimiter) return false;

  const openTag = begin ? begin[0] : delimiter!;
  const closeTag = begin ? `\\end{${begin[1]}${begin[2]}}` : delimiter === '$$' ? '$$' : '\\]';
  let body = line.slice(line.indexOf(openTag) + openTag.length);
  // TeX does not allow blank lines in display math, so one ends an equation that was never closed
  while (!body.includes(closeTag) && state.lines[state.index + 1]?.trim()) body += `\n${state.lines[++state.index]}`;
  const closeAt = body.indexOf(closeTag);
  if (closeAt !== -1) body = body.slice(0, closeAt);

  const [open, close] = begin ? ENVIRONMENTS[begin[1]] : ['', ''];
  // Starred environments, \[ \] and $$ are not numbered
  const isNumbered = begin !== null && !begin[2] && begin[1] !== 'displaymath';
  const eqNumber = isNumbered ? ++state.counters.equation : undefined;
  const label = findLabel(body);
  addSymbol(state, label, 'equation', eqNumber ?? '');
  addNode(state, { type: 'math', content: `${open}${removeLabels(body)}${close}`, eqNumber, label });
  return true;
};
