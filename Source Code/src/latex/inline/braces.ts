/**
 * Balanced-delimiter scanning for LaTeX source. Regexes like `\{([^}]+)\}`
 * stop at the first `}` and break on nested arguments such as
 * `\textbf{a \emph{b} c}`; these helpers count nesting and skip escapes.
 */

export interface Group {
  /** Text between the delimiters */
  content: string;
  /** Index just past the closing delimiter */
  end: number;
}

export function skipWhitespace(src: string, pos: number): number {
  while (pos < src.length && /\s/.test(src[pos])) pos++;
  return pos;
}

/**
 * Reads a balanced group starting at `pos` (which must hold `open`).
 * Braces always nest; for `[...]` groups, brackets inside braces are ignored.
 */
export function readGroup(src: string, pos: number, open = '{', close = '}'): Group | null {
  if (src[pos] !== open) return null;
  let depth = 0;
  let braceDepth = 0;
  for (let i = pos; i < src.length; i++) {
    const ch = src[i];
    if (ch === '\\') {
      i++; // skip the escaped character, e.g. \{ or \}
      continue;
    }
    if (open !== '{') {
      if (ch === '{') braceDepth++;
      else if (ch === '}') braceDepth--;
      if (braceDepth > 0) continue;
    }
    if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return { content: src.slice(pos + 1, i), end: i + 1 };
    }
  }
  return null;
}

/** Reads an optional `[...]` argument, allowing whitespace before it. */
export function readOptionalArg(src: string, pos: number): Group | null {
  return readGroup(src, skipWhitespace(src, pos), '[', ']');
}

/** Reads a mandatory `{...}` argument, allowing whitespace before it. */
export function readMandatoryArg(src: string, pos: number): Group | null {
  return readGroup(src, skipWhitespace(src, pos));
}

/**
 * Finds the first `\cmd` (optionally starred, with optional `[...]` args) and
 * returns its first mandatory argument with nesting intact.
 */
export function findCommandArg(src: string, cmd: string): string {
  const re = new RegExp(`\\\\${cmd}(?![a-zA-Z])\\*?`, 'g');
  let match: RegExpExecArray | null;
  while ((match = re.exec(src)) !== null) {
    let pos = match.index + match[0].length;
    let opt: Group | null;
    while ((opt = readOptionalArg(src, pos))) pos = opt.end;
    const arg = readMandatoryArg(src, pos);
    if (arg) return arg.content.trim();
  }
  return '';
}

/**
 * Replaces every `\cmd[opt]{arg}` with `replacer(arg, opt)`, reading the
 * argument with balanced braces.
 */
export function replaceCommand(
  src: string,
  cmd: string,
  replacer: (arg: string, opt: string | undefined, full: string) => string
): string {
  const re = new RegExp(`\\\\${cmd}(?![a-zA-Z])\\*?`, 'g');
  let out = '';
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(src)) !== null) {
    let pos = match.index + match[0].length;
    const opt = readOptionalArg(src, pos);
    if (opt) pos = opt.end;
    const arg = readMandatoryArg(src, pos);
    if (!arg) continue;
    out += src.slice(last, match.index) + replacer(arg.content, opt?.content, src.slice(match.index, arg.end));
    last = arg.end;
    re.lastIndex = arg.end;
  }
  return out + src.slice(last);
}

/** All first mandatory arguments of every `\cmd` occurrence (e.g. each \author{...}). */
export function findAllCommandArgs(src: string, cmd: string): string[] {
  const results: string[] = [];
  const re = new RegExp(`\\\\${cmd}(?![a-zA-Z])\\*?`, 'g');
  let match: RegExpExecArray | null;
  while ((match = re.exec(src)) !== null) {
    let pos = match.index + match[0].length;
    let opt: Group | null;
    while ((opt = readOptionalArg(src, pos))) pos = opt.end;
    const arg = readMandatoryArg(src, pos);
    if (arg) {
      results.push(arg.content.trim());
      re.lastIndex = arg.end;
    }
  }
  return results;
}
