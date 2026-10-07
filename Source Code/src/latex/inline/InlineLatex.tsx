import React from 'react';
import katex from 'katex';
import type { ParsedLatexDocument } from '../types';
import { readGroup, readMandatoryArg, readOptionalArg, skipWhitespace } from './braces';
import {
  ACCENTS,
  CONTROL_SYMBOLS,
  IGNORED_COMMANDS,
  SILENT_COMMANDS,
  SIZE_DECLARATIONS,
  STYLE_DECLARATIONS,
  TEXT_SYMBOLS,
  formatUnit,
  resolveColor,
} from './symbols';

// ---------------------------------------------------------------- math

const mathCache = new Map<string, string>();

export function renderKaTeX(latex: string, displayMode = false): React.ReactNode {
  const cacheKey = `${displayMode ? 'd' : 'i'}:${latex}`;
  let html = mathCache.get(cacheKey);
  if (html === undefined) {
    html = katex.renderToString(latex, { displayMode, throwOnError: false, strict: false });
    mathCache.set(cacheKey, html);
  }
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

// ---------------------------------------------------------------- helpers

/** LaTeX input conventions for plain text: dashes and quotes. */
function typography(text: string): string {
  return text
    .replace(/---/g, '—')
    .replace(/--/g, '–')
    .replace(/``/g, '“')
    .replace(/''/g, '”')
    .replace(/`/g, '‘')
    .replace(/'/g, '’')
    .replace(/~/g, '\u00A0');
}

/** CSS length for a LaTeX dimension such as `0.45\textwidth`, `10pt` or `2cm`. */
export function parseDimension(dim: string): string {
  const clean = (dim || '').trim();
  if (!clean) return 'auto';
  const value = parseFloat(clean);
  if (/\\(textwidth|linewidth|columnwidth|hsize)$/.test(clean)) return `${Math.round((isNaN(value) ? 1 : value) * 100)}%`;
  if (/\\textheight$/.test(clean)) return `${Math.round((isNaN(value) ? 1 : value) * 100)}vh`;
  const units: Record<string, number> = { cm: 37.8, mm: 3.78, in: 96, pt: 1.33, bp: 1.33, pc: 16, px: 1 };
  const unit = clean.match(/[a-z]+$/)?.[0] ?? '';
  if (unit in units) return `${value * units[unit]}px`;
  if (unit === 'em' || unit === 'ex') return `${value}${unit}`;
  return /^\d+(\.\d+)?$/.test(clean) ? `${clean}px` : 'auto';
}

const openExternal = (e: React.MouseEvent, url: string) => {
  e.preventDefault();
  if (window.electronAPI?.openExternal) window.electronAPI.openExternal(url);
  else window.open(url, '_blank', 'noopener,noreferrer');
};

const scrollToId = (e: React.MouseEvent, id: string, onNavigate?: (id: string) => void) => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  onNavigate?.(id);
};

const LINK_CLASS = 'text-blue-700 dark:text-blue-300 hover:underline';

// ---------------------------------------------------------------- parser

interface InlineContext {
  doc: ParsedLatexDocument;
  onNavigate?: (id: string) => void;
}

/**
 * Recursive-descent renderer for inline LaTeX. Groups `{...}` scope
 * declarations such as `{\bfseries ...}`, arguments are read with balanced
 * braces, and unknown commands render their text argument quietly.
 */
class InlineParser {
  private pos = 0;
  private key = 0;

  constructor(private readonly src: string, private readonly ctx: InlineContext, private readonly keyPrefix = 'k') {}

  parse(): React.ReactNode[] {
    const out: React.ReactNode[] = [];
    let text = '';
    const flush = () => {
      if (text) out.push(typography(text));
      text = '';
    };

    while (this.pos < this.src.length) {
      const ch = this.src[this.pos];
      if (ch === '\\') {
        flush();
        const node = this.parseCommand(out);
        if (node === STOP) break;
        if (node !== null) out.push(node);
      } else if (ch === '$') {
        flush();
        out.push(this.parseDollarMath());
      } else if (ch === '{') {
        flush();
        const group = readGroup(this.src, this.pos);
        if (!group) {
          this.pos++;
          continue;
        }
        this.pos = group.end;
        out.push(this.wrap(<>{this.inline(group.content)}</>));
      } else if (ch === '}') {
        this.pos++; // unbalanced closing brace: drop it
      } else {
        text += ch;
        this.pos++;
      }
    }
    flush();
    return out;
  }

  // ------------------------------------------------------------ building blocks

  private nextKey() {
    return `${this.keyPrefix}-${this.key++}`;
  }

  private wrap(node: React.ReactElement): React.ReactElement {
    return React.cloneElement(node, { key: this.nextKey() });
  }

  /** Renders a nested fragment of source (an argument or group) with its own scope. */
  private inline(src: string): React.ReactNode[] {
    return new InlineParser(src, this.ctx, this.nextKey()).parse();
  }

  private optional(): string | undefined {
    const group = readOptionalArg(this.src, this.pos);
    if (!group) return undefined;
    this.pos = group.end;
    return group.content;
  }

  private mandatory(): string {
    const group = readMandatoryArg(this.src, this.pos);
    if (group) {
      this.pos = group.end;
      return group.content;
    }
    // TeX also accepts a single unbraced token as an argument
    this.pos = skipWhitespace(this.src, this.pos);
    if (this.src[this.pos] === '\\') {
      const name = this.src.slice(this.pos).match(/^\\([a-zA-Z]+|.)/)?.[0] ?? '\\';
      this.pos += name.length;
      return name;
    }
    return this.src[this.pos++] ?? '';
  }

  /** The rest of the current scope, styled by a declaration like \bfseries or \large. */
  private restOfScope(style: React.CSSProperties): React.ReactNode {
    const rest = this.src.slice(this.pos);
    this.pos = this.src.length;
    return this.wrap(<span style={style}>{this.inline(rest)}</span>);
  }

  private parseDollarMath(): React.ReactNode {
    const display = this.src[this.pos + 1] === '$';
    const delim = display ? '$$' : '$';
    const start = this.pos + delim.length;
    let end = start;
    while (end < this.src.length) {
      if (this.src[end] === '\\') end += 2;
      else if (this.src.startsWith(delim, end)) break;
      else end++;
    }
    this.pos = Math.min(end + delim.length, this.src.length);
    return this.wrap(<>{renderKaTeX(this.src.slice(start, end), display)}</>);
  }

  private parseDelimitedMath(close: string, display: boolean): React.ReactNode {
    const start = this.pos;
    const end = this.src.indexOf(close, start);
    const stop = end === -1 ? this.src.length : end;
    this.pos = end === -1 ? this.src.length : end + close.length;
    return this.wrap(<>{renderKaTeX(this.src.slice(start, stop), display)}</>);
  }

  private applyAccent(mark: string): React.ReactNode {
    const arg = this.mandatory();
    const base = arg === '\\i' ? 'i' : arg === '\\j' ? 'j' : arg;
    return (base + mark).normalize('NFC');
  }

  // ------------------------------------------------------------ commands

  /** Returns a node, null for no output, or STOP when the rest of the scope was consumed. */
  private parseCommand(out: React.ReactNode[]): React.ReactNode | null | typeof STOP {
    const rest = this.src.slice(this.pos + 1);
    const word = rest.match(/^[a-zA-Z]+/)?.[0];

    if (!word) {
      const symbol = rest[0] ?? '';
      this.pos += 2;
      if (symbol === '\\') {
        if (this.src[this.pos] === '*') this.pos++;
        this.optional();
        return this.wrap(<br />);
      }
      if (symbol === '(') return this.parseDelimitedMath('\\)', false);
      if (symbol === '[') return this.parseDelimitedMath('\\]', true);
      if (symbol in ACCENTS) return this.applyAccent(ACCENTS[symbol]);
      return symbol in CONTROL_SYMBOLS ? CONTROL_SYMBOLS[symbol] : symbol;
    }

    this.pos += 1 + word.length;
    const starred = this.src[this.pos] === '*';
    if (starred) this.pos++;

    if (word in STYLE_DECLARATIONS) {
      out.push(this.restOfScope(STYLE_DECLARATIONS[word]));
      return STOP;
    }
    if (word in SIZE_DECLARATIONS) {
      out.push(this.restOfScope({ fontSize: SIZE_DECLARATIONS[word] }));
      return STOP;
    }
    if (word === 'color') {
      const color = this.mandatory();
      out.push(this.restOfScope({ color: resolveColor(color) }));
      return STOP;
    }
    if (IGNORED_COMMANDS.has(word)) return null;
    if (word in SILENT_COMMANDS) {
      while (this.optional() !== undefined);
      for (let i = 0; i < SILENT_COMMANDS[word]; i++) this.mandatory();
      return null;
    }
    if (word in TEXT_SYMBOLS) {
      // `\LaTeX{}` is a common way to keep the following space
      if (this.src.startsWith('{}', this.pos)) this.pos += 2;
      return TEXT_SYMBOLS[word];
    }
    if (word.length === 1 && word in ACCENTS) return this.applyAccent(ACCENTS[word]);

    return this.renderCommand(word, starred);
  }

  private renderCommand(name: string, starred: boolean): React.ReactNode | null {
    const { doc, onNavigate } = this.ctx;
    const arg = () => this.inline(this.mandatory());

    switch (name) {
      case 'textbf':
        return this.wrap(<strong className="font-bold">{arg()}</strong>);
      case 'textit':
      case 'emph':
      case 'textsl':
        return this.wrap(<em>{arg()}</em>);
      case 'underline':
      case 'uline':
      case 'ul':
        return this.wrap(<u>{arg()}</u>);
      case 'sout':
      case 'st':
        return this.wrap(<del>{arg()}</del>);
      case 'texttt':
        return this.wrap(<code className="font-mono text-[0.92em]">{arg()}</code>);
      case 'textsc':
        return this.wrap(<span style={{ fontVariant: 'small-caps' }}>{arg()}</span>);
      case 'textsf':
        return this.wrap(<span className="font-sans">{arg()}</span>);
      case 'textrm':
      case 'textnormal':
      case 'textup':
      case 'textmd':
      case 'mbox':
      case 'hbox':
      case 'text':
        return this.wrap(<span>{arg()}</span>);
      case 'textsubscript':
        return this.wrap(<sub>{arg()}</sub>);
      case 'textsuperscript':
        return this.wrap(<sup>{arg()}</sup>);
      case 'hl':
        return this.wrap(<mark className="bg-yellow-200 dark:bg-yellow-500/30 text-inherit px-0.5">{arg()}</mark>);
      case 'fbox':
      case 'boxed':
        return this.wrap(<span className="inline-block border border-current px-1">{arg()}</span>);
      case 'framebox':
      case 'makebox':
        this.optional();
        this.optional();
        return this.wrap(<span className={name === 'framebox' ? 'inline-block border border-current px-1' : ''}>{arg()}</span>);
      case 'parbox': {
        this.optional();
        const width = parseDimension(this.mandatory());
        return this.wrap(<span className="inline-block align-top" style={{ width }}>{arg()}</span>);
      }
      case 'textcolor': {
        this.optional();
        const color = resolveColor(this.mandatory());
        return this.wrap(<span style={{ color }}>{arg()}</span>);
      }
      case 'colorbox': {
        this.optional();
        const color = resolveColor(this.mandatory());
        return this.wrap(<span className="px-1" style={{ backgroundColor: color }}>{arg()}</span>);
      }
      case 'fcolorbox': {
        const border = resolveColor(this.mandatory());
        const background = resolveColor(this.mandatory());
        return this.wrap(<span className="inline-block px-1 border" style={{ borderColor: border, backgroundColor: background }}>{arg()}</span>);
      }
      case 'rotatebox': {
        this.optional();
        const degrees = parseFloat(this.mandatory()) || 0;
        return this.wrap(<span className="inline-block" style={{ transform: `rotate(${-degrees}deg)` }}>{arg()}</span>);
      }
      case 'scalebox': {
        const factor = parseFloat(this.mandatory()) || 1;
        this.optional();
        return this.wrap(<span className="inline-block" style={{ transform: `scale(${factor})` }}>{arg()}</span>);
      }
      case 'raisebox': {
        const lift = parseDimension(this.mandatory());
        this.optional();
        this.optional();
        return this.wrap(<span className="relative inline-block" style={{ top: lift.startsWith('-') ? lift.slice(1) : `-${lift}` }}>{arg()}</span>);
      }
      case 'rule': {
        this.optional();
        const width = parseDimension(this.mandatory());
        const height = parseDimension(this.mandatory());
        return this.wrap(<span className="inline-block bg-current align-middle" style={{ width, height }} />);
      }
      case 'hrulefill':
        return this.wrap(<span className="inline-block w-16 border-b border-current align-middle mx-1" />);
      case 'dotfill':
        return this.wrap(<span className="inline-block w-16 border-b border-dotted border-current align-middle mx-1" />);
      case 'hspace':
        return this.wrap(<span className="inline-block" style={{ width: parseDimension(this.mandatory()) }} />);
      case 'newline':
      case 'linebreak':
        this.optional();
        return this.wrap(<br />);
      case 'href': {
        const url = this.mandatory().trim();
        return this.wrap(<a href={url} onClick={(e) => openExternal(e, url)} className={LINK_CLASS}>{arg()}</a>);
      }
      case 'url':
      case 'nolinkurl': {
        const url = this.mandatory().trim();
        return this.wrap(<a href={url} onClick={(e) => openExternal(e, url)} className={`${LINK_CLASS} font-mono text-[0.9em] break-all`}>{url}</a>);
      }
      case 'ref':
      case 'autoref':
      case 'cref':
      case 'Cref':
      case 'eqref':
      case 'pageref': {
        const key = this.mandatory().trim();
        const entry = doc.symbolTable.get(key);
        const value = entry ? (name === 'pageref' ? entry.page ?? 1 : entry.number) : '??';
        const prefix = entry && (name === 'autoref' || name === 'cref' || name === 'Cref') ? `${capitalize(entry.type)} ` : '';
        const label = name === 'eqref' ? `(${value})` : `${prefix}${value}`;
        return this.wrap(
          <a href={`#${key}`} onClick={(e) => scrollToId(e, key, onNavigate)} className={entry ? LINK_CLASS : 'font-bold'} title={entry ? undefined : `Undefined reference: ${key}`}>
            {label}
          </a>
        );
      }
      case 'cite':
      case 'citep':
      case 'citet':
      case 'parencite':
      case 'textcite':
      case 'autocite':
      case 'citealp': {
        const first = this.optional();
        const second = this.optional();
        const note = second ?? first;
        const keys = this.mandatory().split(',').map((k) => k.trim()).filter(Boolean);
        const links = keys.map((key, i) => {
          const ref = doc.references.find((r) => r.key === key);
          return (
            <React.Fragment key={key}>
              {i > 0 && ', '}
              <a href={`#ref-${key}`} onClick={(e) => scrollToId(e, `ref-${key}`)} className={ref ? LINK_CLASS : 'font-bold'} title={ref ? undefined : `Undefined citation: ${key}`}>
                {ref ? ref.number : '?'}
              </a>
            </React.Fragment>
          );
        });
        return this.wrap(<span>[{links}{note ? `, ${note}` : ''}]</span>);
      }
      case 'footnotemark': {
        // The parser numbers footnotes document-wide and leaves \footnotemark[n]
        const number = this.optional();
        if (!number) return null;
        return this.wrap(
          <sup>
            <a href={`#fn-${number}`} onClick={(e) => scrollToId(e, `fn-${number}`)} className={LINK_CLASS}>{number}</a>
          </sup>
        );
      }
      case 'footnote':
        this.optional();
        this.mandatory();
        return null;
      case 'verb': {
        const delim = this.src[this.pos];
        const end = this.src.indexOf(delim, this.pos + 1);
        const code = end === -1 ? this.src.slice(this.pos + 1) : this.src.slice(this.pos + 1, end);
        this.pos = end === -1 ? this.src.length : end + 1;
        return this.wrap(<code className="font-mono text-[0.92em] whitespace-pre">{starred ? code.replace(/ /g, '␣') : code}</code>);
      }
      case 'SI':
      case 'qty': {
        this.optional();
        const value = this.mandatory();
        return `${value}\u00A0${formatUnit(this.mandatory())}`;
      }
      case 'si':
      case 'unit':
        this.optional();
        return formatUnit(this.mandatory());
      case 'num':
        this.optional();
        return this.mandatory();
      case 'gls':
      case 'glspl':
      case 'acrshort':
      case 'acs':
      case 'Gls': {
        const acronym = doc.acronyms.get(this.mandatory().trim());
        return acronym ? this.wrap(<abbr title={acronym.long} className="no-underline">{acronym.short}</abbr>) : null;
      }
      case 'acrlong':
      case 'acl': {
        const acronym = doc.acronyms.get(this.mandatory().trim());
        return acronym?.long ?? null;
      }
      case 'acrfull':
      case 'acf': {
        const acronym = doc.acronyms.get(this.mandatory().trim());
        return acronym ? `${acronym.long} (${acronym.short})` : null;
      }
      // Author blocks: IEEEtran, llncs, elsarticle, sn-jnl
      case 'IEEEauthorblockN':
        return this.wrap(<span className="block font-semibold">{arg()}</span>);
      case 'IEEEauthorblockA':
        return this.wrap(<span className="block text-xs italic leading-snug">{arg()}</span>);
      case 'fnm':
      case 'sur':
        return this.wrap(<span>{arg()}</span>);
      // Address parts (acmart, sn-jnl) are listed comma-separated
      case 'institution':
      case 'department':
      case 'orgdiv':
      case 'orgname':
      case 'orgaddress':
      case 'street':
      case 'city':
      case 'state':
      case 'postcode':
      case 'country':
        return this.wrap(<span className="after:content-[',_'] last:after:content-none">{arg()}</span>);
      case 'inst':
      case 'affilmark':
        return this.wrap(<sup>{arg()}</sup>);
      case 'email':
      case 'ead':
        this.optional();
        return this.wrap(<span className="block font-mono text-[0.85em]">{arg()}</span>);
      case 'corref':
      case 'fnref':
      case 'tnoteref':
      case 'orcid':
      case 'orcidID':
        this.optional();
        this.mandatory();
        return null;
      case 'today':
        return doc.date || new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
      default:
        return this.renderUnknown(name);
    }
  }

  /** Unknown command: keep its text argument (usually the last one) and nothing else. */
  private renderUnknown(name: string): React.ReactNode | null {
    while (this.optional() !== undefined);
    let last: string | undefined;
    let group;
    while (this.src[this.pos] === '{' && (group = readGroup(this.src, this.pos))) {
      last = group.content;
      this.pos = group.end;
    }
    if (last === undefined) return null;
    return this.wrap(<span title={`Unsupported LaTeX command: \\${name}`}>{this.inline(last)}</span>);
  }
}

const STOP = Symbol('stop');
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Renders inline LaTeX (formatting, math, references, citations) as React nodes. */
export function formatInlineLatex(text: string, doc: ParsedLatexDocument, onNavigate?: (id: string) => void): React.ReactNode {
  if (!text) return null;
  return <>{new InlineParser(text, { doc, onNavigate }).parse()}</>;
}
