import { readGroup, readMandatoryArg, readOptionalArg } from '../inline/braces';
import { collect, COMMAND_RE, ENVIRONMENT_RE, Macro, Macros } from './macroDefinitions';

const MAX_PASSES = 5;
const MAX_LENGTH = 2_000_000;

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
