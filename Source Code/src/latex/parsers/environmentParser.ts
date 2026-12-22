import { findCommandArg } from '../inline/braces';

/** First argument of a command, for example the caption of a figure */
export const extractArg = findCommandArg;

export const extractBlock = (fullText: string, env: string): string =>
  fullText.match(new RegExp(`\\\\begin\\{${env}\\}([\\s\\S]*?)\\\\end\\{${env}\\}`, 'i'))?.[1].trim() ?? '';

/** Which of the environments `line` opens, starred or not */
export const openedEnvironment = <T extends string>(line: string, names: readonly T[]): T | undefined =>
  names.find((name) => line.includes(`\\begin{${name}}`) || line.includes(`\\begin{${name}*}`));

/** Last line of the environment, counting nested ones of the same name; -1 when it is never closed */
function findEnd(lines: string[], start: number, env: string): number {
  const marker = new RegExp(`\\\\(begin|end)\\{${env}\\*?\\}`, 'g');
  let depth = 0;
  for (let i = start; i < lines.length; i++) {
    for (const [, kind] of lines[i].matchAll(marker)) depth += kind === 'begin' ? 1 : -1;
    if (depth <= 0) return i;
  }
  return -1;
}

/** Returns the source of the environment opened on the current line and moves to its last line */
export function takeSource(state: { lines: string[]; index: number }, env: string): string {
  const { lines, index } = state;
  let end = findEnd(lines, index, env);
  if (end === -1) {
    // Never closed: take the paragraph, so the rest of the document still shows
    end = index;
    while (lines[end + 1]?.trim() && !lines[end + 1].includes('\\end{document}')) end++;
  }
  state.index = end;
  return lines.slice(index, end + 1).join('\n');
}

/** Like `takeSource`, without the \begin and \end markers and their arguments */
export function takeEnvironment(state: { lines: string[]; index: number }, env: string): string {
  return takeSource(state, env)
    .replace(new RegExp(`^[\\s\\S]*?\\\\begin\\{${env}\\*?\\}(?:\\[[^\\]]*\\])?(?:\\{[^}]*\\})*`), '')
    .replace(new RegExp(`\\\\end\\{${env}\\*?\\}[^\\n]*$`), '')
    .trim();
}
