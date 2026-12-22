import { isLatexDocument } from '../../utils/formatDetector';
import { TABLE_HEADER_RE } from './styles';
import type { DocumentReference } from './types';

const YEAR_RE = /\b(?:19|20)\d\d\b/;
const plain = (text: string) =>
  text.replace(/\\[a-zA-Z]+\*?/g, '').replace(/[{}*]|``|''/g, '').replace(/\\(.)/g, '$1').replace(/\s+/g, ' ').trim();

function fromBibitems(content: string): DocumentReference[] {
  const entries = content.matchAll(/\\bibitem(?:\[[^\]]*\])?\{([^}]+)\}([\s\S]*?)(?=\\bibitem|\\end\{thebibliography\}|$)/g);
  return Array.from(entries, ([, key, body]) => {
    const text = body.replace(/(?<!\\)%.*$/gm, '').trim();
    const title = text.match(/\\(?:textit|emph)\{([^}]+)\}|``([\s\S]+?),?''/);
    const before = title?.index ? text.slice(0, title.index) : text.split(/[.]\s/)[0];
    return {
      key: key.trim(),
      text: plain(text),
      title: title ? plain(title[1] ?? title[2]) : undefined,
      authors: plain(before).replace(/[,.\s]+$/, '') || undefined,
      year: text.match(YEAR_RE)?.[0],
    };
  });
}

function fromBibtex(content: string): DocumentReference[] {
  const entries = content.matchAll(/^\s*@(?!comment|string|preamble)[a-zA-Z]+\s*\{\s*([^,\s]+)\s*,([\s\S]*?)(?=^\s*@|\\end\{filecontents|(?![\s\S]))/gim);
  return Array.from(entries, ([, key, body]) => {
    const field = (name: string) => {
      const value = body.match(new RegExp(`\\b${name}\\s*=\\s*(?:\\{((?:[^{}]|\\{[^{}]*\\})*)\\}|"([^"]*)"|(\\w+))`, 'i'));
      return value ? plain(value[1] ?? value[2] ?? value[3]) : undefined;
    };
    const [authors, title, year] = [field('author'), field('title'), field('year')];
    return { key, authors, title, year, text: [authors, title, field('journal') ?? field('booktitle'), year].filter(Boolean).join('. ') };
  });
}

function fromFootnotes(content: string): DocumentReference[] {
  return Array.from(content.matchAll(/^\[\^([^\]]+)\]:\s*(.+)$/gm), ([, key, text]) => ({
    key,
    text: plain(text),
    title: text.match(/\*([^*]+)\*/)?.[1],
    year: text.match(YEAR_RE)?.[0],
  }));
}

function fromTable(content: string): DocumentReference[] {
  const header = content.match(TABLE_HEADER_RE);
  if (header?.index === undefined) return [];
  const references: DocumentReference[] = [];
  for (const line of content.slice(header.index).split('\n').slice(2)) {
    if (!line.trim().startsWith('|')) break;
    const [key, authors, title, ...rest] = line.split(/(?<!\\)\|/).slice(1, -1).map(plain);
    references.push({ key: key.replace(/[[\]]/g, ''), authors, title, year: rest.join(' ').match(YEAR_RE)?.[0], text: [authors, title, ...rest].join('. ') });
  }
  return references;
}

/** Every reference the document lists, each key once */
export function findReferences(content: string, name?: string): DocumentReference[] {
  const found = isLatexDocument({ name, content })
    ? [...fromBibitems(content), ...fromBibtex(content)]
    : [...fromFootnotes(content), ...fromTable(content)];
  return [...new Map(found.reverse().filter((ref) => ref.key).map((ref) => [ref.key, ref])).values()].reverse();
}
