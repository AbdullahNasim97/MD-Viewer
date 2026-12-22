import { readGroup, readMandatoryArg, readOptionalArg } from '../../../latex/inline/braces';
import { ACCENTS, CONTROL_SYMBOLS, SILENT_COMMANDS, TEXT_SYMBOLS } from '../../../latex/inline/symbols';
import type { ParsedLatexDocument } from '../../../latex/types';
import { HIGHLIGHT_COLORS } from '../../../utils/highlightColors';
import { ConversionStats } from '../types';
import { escapeMarkdown, isDeclaration, LIGATURES, plainAddress, wrap, WRAPPERS } from './markdownText';

export interface MarkdownContext {
  doc: ParsedLatexDocument;
  stats: ConversionStats;
}

const FIXED: Record<string, string> = { newline: '<br>', linebreak: '<br>', hrulefill: '\n\n---\n\n' };

/** Converts LaTeX text to Markdown one piece at a time, so nested commands keep their nesting */
export function toMarkdownInline(src: string, ctx: MarkdownContext): string {
  let [pos, out] = [0, ''];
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
    if (Object.hasOwn(WRAPPERS, name)) return wrap(WRAPPERS[name], inner());
    if (name === 'texttt') return `\`${argument().replace(/\\([%&#_${}])/g, '$1')}\``;
    if (name === 'verb') return `\`${upTo(src[pos++])}\``;
    if (/^cite|cite$/.test(name)) {
      skipOptions();
      return argument().split(',').map((key) => (ctx.stats.citations++, `[@${key.trim()}]`)).join(' ');
    }
    if (/^(?:ref|autoref|[cC]ref|eqref|pageref)$/.test(name)) {
      const entry = ctx.doc.symbolTable.get(argument().trim());
      return name === 'eqref' ? `(${entry?.number ?? '?'})` : `${entry?.number ?? '?'}`;
    }
    if (name === 'footnotemark') {
      const number = readOptionalArg(src, pos);
      pos = number?.end ?? pos;
      return number ? `[^${number.content}]` : '';
    }
    if (name === 'href') return ((url) => `[${inner()}](${url})`)(plainAddress(argument()));
    if (name === 'url') return `<${plainAddress(argument())}>`;
    if (name === 'includegraphics') return skipOptions(), `![](${argument()})`;
    if (name === 'colorbox') {
      const requested = argument().trim();
      const color = HIGHLIGHT_COLORS.find(({ latex }) => latex === requested);
      return wrap([color ? `<mark style="background-color: ${color.hex}">` : '<mark>', '</mark>'], inner());
    }
    if (name in TEXT_SYMBOLS) return pos = readGroup(src, pos)?.content === '' ? pos + 2 : pos, escapeMarkdown(TEXT_SYMBOLS[name]);
    if (Object.hasOwn(FIXED, name)) return FIXED[name];
    if (name in SILENT_COMMANDS) return Array.from({ length: SILENT_COMMANDS[name] }, argument), '';
    if (isDeclaration(name)) return '';
    skipOptions();
    if (name === 'textcolor') argument();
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
      const ligature = LIGATURES.find(([text]) => src.startsWith(text, pos));
      out += ligature ? ligature[1] : escapeMarkdown(ch);
      pos += ligature?.[0].length ?? 1;
    }
  }
  return out;
}
