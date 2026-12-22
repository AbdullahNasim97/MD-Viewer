import { readGroup, readMandatoryArg, readOptionalArg } from '../inline/braces';
import { lineBreaks } from './comments';

interface Macro {
  argCount: number;
  defaultArg?: string;
  /** One body for a command; what replaces \begin and \end for an environment */
  bodies: string[];
}
type Macros = Map<string, Macro>;

const COMMAND_RE = /\\(?:(?:re)?newcommand|providecommand|DeclareMathOperator)\*?\s*(?:\{\s*\\([a-zA-Z]+)\s*\}|\\([a-zA-Z]+))|\\def\s*\\([a-zA-Z]+)((?:#\d)*)/g;
const ENVIRONMENT_RE = /\\(?:re)?newenvironment\*?\s*\{([^}]+)\}/g;
const MAX_PASSES = 5;
const MAX_LENGTH = 2_000_000;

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
function collect(text: string, pattern: RegExp, bodyCount: number) {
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

/** Reads a macro's arguments at `position`; null when some are missing */
function readArguments(text: string, position: number, { argCount, defaultArg }: Macro) {
  const args: string[] = [];
  let end = position;
  if (argCount > 0 && defaultArg !== undefined) {
    const optional = readOptionalArg(text, end);
    args.push(optional?.content ?? defaultArg);
    end = optional?.end ?? end;
  }
  while (args.length < argCount) {
    const arg = readMandatoryArg(text, end);
    if (!arg) return null;
    args.push(arg.content);
    end = arg.end;
  }
  return { args, end };
}

const fill = (body: string, args: string[]) => body.replace(/#([1-9])/g, (_all, n: string) => args[Number(n) - 1] ?? '');

/** Replaces each match of `pattern` whose first group names a macro */
function expand(text: string, pattern: RegExp, macros: Macros): string {
  let out = '';
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const macro = macros.get(match[1]);
    const call = macro && match.index >= last && readArguments(text, match.index + match[0].length, macro);
    if (!call) continue;
    // Without arguments the braces in "\name{}" only end the command's name
    const end = macro.argCount === 0 && readGroup(text, call.end)?.content === '' ? call.end + 2 : call.end;
    out += text.slice(last, match.index) + fill(macro.bodies[0], call.args);
    last = end;
  }
  return out + text.slice(last);
}

/** Applies the document's own \newcommand, \def and \newenvironment definitions */
export function expandMacros(source: string): string {
  const environments = collect(source, ENVIRONMENT_RE, 2);
  const commands = collect(environments.text, COMMAND_RE, 1);
  const endings: Macros = new Map([...environments.macros].map(([name, { bodies }]) => [name, { argCount: 0, bodies: [bodies[1]] }]));
  let { text } = commands;
  if (environments.macros.size + commands.macros.size === 0) return text;

  // Macros can use other macros; the limits stop the ones that use themselves
  for (let pass = 0; pass < MAX_PASSES && text.length < MAX_LENGTH; pass++) {
    const before = text;
    text = expand(text, /\\begin\{([^}]+)\}/g, environments.macros);
    text = expand(text, /\\end\{([^}]+)\}/g, endings);
    text = expand(text, /\\([a-zA-Z]+)/g, commands.macros);
    if (text === before) break;
  }
  return text;
}
