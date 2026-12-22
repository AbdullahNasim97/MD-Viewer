import { readGroup, readMandatoryArg, readOptionalArg, skipWhitespace } from './braces';

/** Reads LaTeX arguments from a position that moves forward */
export class InlineReader {
  protected pos = 0;

  constructor(protected readonly src: string) {}

  optional(): string | undefined {
    const group = readOptionalArg(this.src, this.pos);
    if (group) this.pos = group.end;
    return group?.content;
  }

  mandatory(): string {
    const group = readMandatoryArg(this.src, this.pos);
    if (group) {
      this.pos = group.end;
      return group.content;
    }
    // TeX also accepts a single unbraced token as an argument
    this.pos = skipWhitespace(this.src, this.pos);
    const token = this.src.slice(this.pos).match(/^(?:\\(?:[a-zA-Z]+|.)|[\s\S])/)?.[0] ?? '';
    this.pos += token.length;
    return token;
  }

  /** The text up to a closing mark, and moves past it */
  until(close: string): string {
    const end = this.src.indexOf(close, this.pos);
    const text = this.src.slice(this.pos, end === -1 ? undefined : end);
    this.pos = end === -1 ? this.src.length : end + close.length;
    return text;
  }

  /** `\verb|text|`: any character can be the mark */
  verbatim(): string {
    const mark = this.src[this.pos++] ?? '';
    return mark ? this.until(mark) : '';
  }

  /** All arguments of an unknown command; the last one is usually its text */
  lastArgument(): string | undefined {
    while (this.optional() !== undefined);
    let last: string | undefined;
    for (let group = readGroup(this.src, this.pos); group; group = readGroup(this.src, this.pos)) {
      last = group.content;
      this.pos = group.end;
    }
    return last;
  }

  /** Math between dollar signs; `\$` inside does not end it */
  protected dollarMath(): { source: string; isDisplay: boolean } {
    const isDisplay = this.src[this.pos + 1] === '$';
    const mark = isDisplay ? '$$' : '$';
    const start = this.pos + mark.length;
    let end = start;
    while (end < this.src.length && !this.src.startsWith(mark, end)) end += this.src[end] === '\\' ? 2 : 1;
    this.pos = Math.min(end + mark.length, this.src.length);
    return { source: this.src.slice(start, end), isDisplay };
  }
}
