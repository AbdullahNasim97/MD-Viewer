import { readMandatoryArg, readOptionalArg } from '../inline/braces';
import { lineBreaks } from './comments';

export interface Macro {
  argCount: number;
  defaultArg?: string;
  /** One body for a command; what replaces \begin and \end for an environment */
  bodies: string[];
}
export type Macros = Map<string, Macro>;

export const COMMAND_RE = /\\(?:(?:re)?newcommand|providecommand|DeclareMathOperator)\*?\s*(?:\{\s*\\([a-zA-Z]+)\s*\}|\\([a-zA-Z]+))|\\def\s*\\([a-zA-Z]+)((?:#\d)*)/g;
export const ENVIRONMENT_RE = /\\(?:re)?newenvironment\*?\s*\{([^}]+)\}/g;

/** Reads `[count][default]{body}...` from `position` */
function readDefinition(text: string, position: number, bodyCount: number) {
  const count = readOptionalArg(text, position);
  const fallback = count && readOptionalArg(text, count.end);
  let end = fallback?.end ?? count?.end ?? position;
  const bodies: string[] = [];
  for (let i = 0; i < bodyCount; i++) {
    const body = readMandatoryArg(text, end);
    if (!body) return null;
    // One line, so using the macro does not move the lines below it
    bodies.push(body.content.replace(/\s*\n\s*/g, ' '));
    end = body.end;
  }
  return { macro: { argCount: Number(count?.content ?? 0), defaultArg: fallback?.content, bodies } as Macro, end };
}

/** Collects the definitions `pattern` finds and removes them from the text */
export function collect(text: string, pattern: RegExp, bodyCount: number) {
  const macros: Macros = new Map();
  let rest = '';
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const definition = match.index < last ? null : readDefinition(text, match.index + match[0].length, bodyCount);
    if (!definition) continue;
    if (match[4]) definition.macro.argCount = match[4].length / 2; // \def\name#1#2
    if (match[0].startsWith('\\Declare')) definition.macro.bodies = [`\\operatorname{${definition.macro.bodies[0]}}`];
    macros.set(match[1] ?? match[2] ?? match[3], definition.macro);
    rest += text.slice(last, match.index) + lineBreaks(text.slice(match.index, definition.end));
    last = definition.end;
  }
  return { macros, text: rest + text.slice(last) };
}
