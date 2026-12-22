import { readGroup, readMandatoryArg, readOptionalArg } from '../../../latex/inline/braces';
import { ACCENTS, CONTROL_SYMBOLS, IGNORED_COMMANDS, SILENT_COMMANDS, SIZE_DECLARATIONS, STYLE_DECLARATIONS, TEXT_SYMBOLS } from '../../../latex/inline/symbols';
import type { ParsedLatexDocument } from '../../../latex/types';
import { HIGHLIGHT_COLORS } from '../../../utils/highlightColors';
import { ConversionStats } from '../types';

export interface MarkdownContext {
  doc: ParsedLatexDocument;
  stats: ConversionStats;
}

const WRAPPERS: Record<string, [string, string]> = {
  textbf: ['**', '**'], textit: ['*', '*'], emph: ['*', '*'], textsl: ['*', '*'], sout: ['~~', '~~'], st: ['~~', '~~'],
  underline: ['<u>', '</u>'], uline: ['<u>', '</u>'], ul: ['<u>', '</u>'], hl: ['<mark>', '</mark>'],
  textsubscript: ['<sub>', '</sub>'], textsuperscript: ['<sup>', '</sup>'],
};
const isDeclaration = (name: string) => IGNORED_COMMANDS.has(name) || name in SIZE_DECLARATIONS || name in STYLE_DECLARATIONS;
const escapeMarkdown = (ch: string) => (/[*_`<|]/.test(ch) ? `\\${ch}` : ch);

/** Markdown emphasis does not work with spaces just inside the markers */
const wrap = ([open, close]: [string, string], text: string) =>
  text.trim() ? text.replace(/^(\s*)([\s\S]*?)(\s*)$/, (_all, before, inner, after) => before + open + inner + close + after) : text;

/** Converts LaTeX text to Markdown one piece at a time, so nested commands keep their nesting */
export function toMarkdownInline(src: string, ctx: MarkdownContext): string {
  let pos = 0;
  let out = '';
  const argument = () => {
    const group = readMandatoryArg(src, pos);
    if (group) pos = group.end;
    return group?.content ?? '';
  };
  const skipOptions = () => {
    for (let group; (group = readOptionalArg(src, pos)); ) pos = group.end;
  };
  const inner = () => toMarkdownInline(argument(), ctx);
  const upTo = (close: string) => {
    const end = src.indexOf(close, pos);
    const text = src.slice(pos, end === -1 ? undefined : end);
    pos = end === -1 ? src.length : end + close.length;
    return text.trim();
  };

  const command = (name: string): string => {
    if (name in WRAPPERS) return wrap(WRAPPERS[name], inner());
    if (name === 'texttt') return `\`${argument().replace(/\\([%&#_${}])/g, '$1')}\``;
    if (name === 'verb') return `\`${upTo(src[pos++])}\``;
    if (/^cite/.test(name) || /cite$/.test(name)) {
      skipOptions();
      return argument().split(',').map((key) => (ctx.stats.citations++, `[@${key.trim()}]`)).join(' ');
    }
    if (/^(?:ref|autoref|[cC]ref|eqref|pageref)$/.test(name)) {
      const entry = ctx.doc.symbolTable.get(argument().trim());
      return name === 'eqref' ? `(${entry?.number ?? '?'})` : `${entry?.number ?? '?'}`;
    }
    if (name === 'footnotemark') {
      const number = readOptionalArg(src, pos);
      if (number) pos = number.end;
      return number ? `[^${number.content}]` : '';
    }
    if (name === 'href') return ((url) => `[${inner()}](${url})`)(argument().replace(/\\([%#&_])/g, '$1'));
    if (name === 'url') return `<${argument().replace(/\\([%#&_])/g, '$1')}>`;
    if (name === 'includegraphics') return skipOptions(), `![](${argument()})`;
    if (name === 'colorbox') {
      const name = argument().trim();
      const color = HIGHLIGHT_COLORS.find((c) => c.latex === name);
      return wrap([color ? `<mark style="background-color: ${color.hex}">` : '<mark>', '</mark>'], inner());
    }
    if (name === 'textcolor') return skipOptions(), argument(), inner();
    if (name in TEXT_SYMBOLS) return pos = readGroup(src, pos)?.content === '' ? pos + 2 : pos, escapeMarkdown(TEXT_SYMBOLS[name]);
    if (name === 'newline' || name === 'linebreak') return '<br>';
    if (name === 'hrulefill') return '\n\n---\n\n';
    if (name in SILENT_COMMANDS) {
      for (let i = 0; i < SILENT_COMMANDS[name]; i++) argument();
      return '';
    }
    if (isDeclaration(name)) return '';
    skipOptions();
    // An unknown command: keep the text it is applied to, or the command itself
    return src[pos] === '{' ? inner() : `\\${name}`;
  };

  while (pos < src.length) {
    const ch = src[pos];
    if (ch === '$') {
      const delimiter = src.startsWith('$$', pos) ? '$$' : '$';
      pos += delimiter.length;
      out += `${delimiter}${upTo(delimiter)}${delimiter}`;
    } else if (ch === '{') {
      const group = readGroup(src, pos);
      pos = group?.end ?? pos + 1;
      out += group ? toMarkdownInline(group.content, ctx) : '';
    } else if (ch === '\\') {
      const name = src.slice(pos + 1).match(/^(?:[a-zA-Z]+\*?|[\s\S])/)?.[0] ?? '';
      pos += name.length + 1;
      if (name === '\\') skipOptions(), (out += '<br>');
      else if (name === '(' || name === '[') out += `$${upTo(name === '(' ? '\\)' : '\\]')}$`;
      else if (name in ACCENTS && (src[pos] === '{' || !/[a-z]/i.test(name))) {
        const letter = src[pos] === '{' ? argument() : src[pos++] ?? '';
        out += (letter + ACCENTS[name]).normalize('NFC');
      } else if (name in CONTROL_SYMBOLS) out += /[$_]/.test(name) ? `\\${name}` : CONTROL_SYMBOLS[name];
      else {
        // TeX ignores spaces after a command that takes no argument
        if (/^[a-zA-Z]/.test(name) && isDeclaration(name)) while (/\s/.test(src[pos] ?? '')) pos++;
        out += command(name.replace(/\*$/, ''));
      }
    } else {
      const ligature = [['---', '—'], ['--', '–'], ['``', '“'], ["''", '”'], ['~', ' ']].find(([text]) => src.startsWith(text, pos));
      out += ligature ? ligature[1] : escapeMarkdown(ch);
      pos += ligature?.[0].length ?? 1;
    }
  }
  return out;
}
