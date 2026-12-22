import type { LatexASTNode } from '../types';
import { openedEnvironment, takeSource } from './environmentParser';

const LIST_TYPES = ['itemize', 'enumerate', 'description'] as const;
type ListItem = NonNullable<LatexASTNode['listItemsParsed']>[number];

const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];

/** Number of an enumerate item, following an enumitem template such as (\alph*) or 1. */
function itemNumber(index: number, template?: string): string {
  if (!template) return `${index}.`;
  const letter = String.fromCharCode(96 + index);
  const roman = ROMAN[index - 1] ?? `${index}`;
  return template
    .replace(/\\alph\*/g, letter)
    .replace(/\\Alph\*/g, letter.toUpperCase())
    .replace(/\\roman\*/g, roman)
    .replace(/\\Roman\*/g, roman.toUpperCase())
    .replace(/\\arabic\*/g, `${index}`)
    .replace(/a\)/g, `${letter})`)
    .replace(/1\./g, `${index}.`);
}

/** Takes the lists nested in a list's body out of the text, leaving a marker for each */
function extractNested(body: string, page: number, lineNumber: number) {
  const nested: LatexASTNode[] = [];
  const state = { lines: body.split('\n'), index: 0 };
  const text: string[] = [];
  for (; state.index < state.lines.length; state.index++) {
    const line = state.lines[state.index];
    const env = openedEnvironment(line, LIST_TYPES);
    if (!env) {
      text.push(line);
      continue;
    }
    const begin = line.indexOf(`\\begin{${env}`);
    text.push(`${line.slice(0, begin)}\u0000${nested.length}\u0000`);
    nested.push(parseListBlock(takeSource(state, env).slice(begin), page, lineNumber));
  }
  return { text: text.join('\n'), nested };
}

/** Parses the source of an itemize, enumerate or description environment */
export function parseListBlock(source: string, page: number, lineNumber: number): LatexASTNode {
  // Only the first line decides: the source can contain lists of other types
  const listType = openedEnvironment(source.split('\n', 1)[0], LIST_TYPES) ?? 'itemize';
  const [, options, body] = source.match(/\\begin\{\w+\*?\}(?:\[([^\]]*)\])?([\s\S]*?)(?:\\end\{\w+\*?\}[^\n]*)?$/) ?? [];
  // Either label=(\alph*) among other options, or the short form [(a)]
  const labelTemplate = options?.match(/label=([^,]+)/)?.[1].trim() ?? (options?.includes('=') ? undefined : options?.trim());
  const { text, nested } = extractNested(body ?? '', page, lineNumber);

  let count = 0;
  const listItemsParsed: ListItem[] = [];
  const parts = text.split(/\\item(?![a-zA-Z])(?:\s*\[([^\]]*)\])?/);
  for (let i = 1; i < parts.length; i += 2) {
    const customLabel = parts[i] || undefined;
    const children = Array.from(parts[i + 1].matchAll(/\u0000(\d+)\u0000/g), (m) => nested[Number(m[1])]);
    const itemText = parts[i + 1].replace(/\u0000\d+\u0000/g, '').trim();
    const automatic = listType === 'enumerate' ? itemNumber(++count, labelTemplate) : listType === 'itemize' ? '•' : undefined;
    if (customLabel && listType === 'enumerate') count--; // \item[x] does not use up a number
    if (!itemText && !customLabel && children.length === 0) continue;
    listItemsParsed.push({ text: itemText, customLabel, numberStr: customLabel ?? automatic, children });
  }

  return { type: 'list', listType, isOrdered: listType === 'enumerate', labelTemplate, listItemsParsed, page, lineNumber };
}
