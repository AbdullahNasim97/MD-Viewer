import React from 'react';
import { readGroup } from './braces';
import { INLINE_COMMANDS } from './commands';
import type { InlineContext } from './commands/types';
import { InlineReader } from './InlineReader';
import { renderKaTeX } from './math';
import { ACCENTS, CONTROL_SYMBOLS, declaredStyle, IGNORED_COMMANDS, resolveColor, SILENT_COMMANDS, TEXT_SYMBOLS, typography } from './symbols';

/** Turns inline LaTeX into React nodes. Unknown commands show their text argument. */
export class InlineParser extends InlineReader {
  private nodes: React.ReactNode[] = [];
  private text = '';

  constructor(src: string, private readonly ctx: InlineContext) {
    super(src);
  }

  parse(): React.ReactNode[] {
    while (this.pos < this.src.length) {
      const ch = this.src[this.pos];
      if (ch === '\\') this.command();
      else if (ch === '$') {
        const { source, isDisplay } = this.dollarMath();
        this.add(renderKaTeX(source, isDisplay));
      } else if (ch === '{' || ch === '}') this.group();
      else {
        this.text += ch;
        this.pos++;
      }
    }
    this.flush();
    return this.nodes;
  }

  private flush() {
    if (this.text) this.nodes.push(typography(this.text));
    this.text = '';
  }

  private add(node: React.ReactNode) {
    if (node === null || node === '') return;
    this.flush();
    this.nodes.push(typeof node === 'string' ? node : <React.Fragment key={this.nodes.length}>{node}</React.Fragment>);
  }

  private inline = (src: string) => <>{new InlineParser(src, this.ctx).parse()}</>;

  private group() {
    const group = readGroup(this.src, this.pos);
    this.pos = group?.end ?? this.pos + 1; // an unbalanced brace is dropped
    if (group) this.add(this.inline(group.content));
  }

  /** A declaration such as \bfseries styles everything up to the end of its group */
  private styleRest(style: React.CSSProperties) {
    const rest = this.src.slice(this.pos);
    this.pos = this.src.length;
    this.add(<span style={style}>{this.inline(rest)}</span>);
  }

  private command() {
    const name = this.src.slice(this.pos + 1).match(/^(?:[a-zA-Z]+|[\s\S])/)?.[0] ?? '';
    this.pos += 1 + name.length;
    if (name === '(') return this.add(renderKaTeX(this.until('\\)')));
    if (name === '[') return this.add(renderKaTeX(this.until('\\]'), true));

    const starred = this.src[this.pos] === '*' && /^(?:[a-zA-Z]+|\\)$/.test(name);
    this.pos += Number(starred);
    if (name === '\\') {
      this.optional();
      return this.add(<br />);
    }
    if (Object.hasOwn(ACCENTS, name)) {
      const letter = this.mandatory().replace(/^\\([ij])$/, '$1');
      return this.add((letter + ACCENTS[name]).normalize('NFC'));
    }
    if (!/^[a-zA-Z]/.test(name)) return this.add(CONTROL_SYMBOLS[name] ?? name);

    const style = declaredStyle(name);
    if (style) return this.styleRest(style);
    if (name === 'color') return this.styleRest({ color: resolveColor(this.mandatory()) });
    if (IGNORED_COMMANDS.has(name)) return;
    if (Object.hasOwn(SILENT_COMMANDS, name)) {
      while (this.optional() !== undefined);
      for (let i = 0; i < SILENT_COMMANDS[name]; i++) this.mandatory();
      return;
    }
    if (Object.hasOwn(TEXT_SYMBOLS, name)) {
      // `\LaTeX{}` is a common way to keep the following space
      if (this.src.startsWith('{}', this.pos)) this.pos += 2;
      return this.add(TEXT_SYMBOLS[name]);
    }
    if (Object.hasOwn(INLINE_COMMANDS, name)) {
      const text = () => this.inline(this.mandatory());
      return this.add(INLINE_COMMANDS[name]({ ...this.ctx, name, starred, reader: this, text }));
    }
    const text = this.lastArgument();
    if (text !== undefined) this.add(<span title={`Unsupported LaTeX command: \\${name}`}>{this.inline(text)}</span>);
  }
}
