export interface TextMatch {
  start: number;
  end: number;
}

export function buildSearchRegex(query: string, options: { matchCase: boolean; wholeWord: boolean }): RegExp | null {
  if (!query) return null;
  const literal = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // \b only works next to word characters, so check the neighbours instead
  const pattern = options.wholeWord ? `(?<![\\p{L}\\p{N}_])${literal}(?![\\p{L}\\p{N}_])` : literal;
  return new RegExp(pattern, options.matchCase ? 'gu' : 'giu');
}

export function findMatches(text: string, regex: RegExp | null): TextMatch[] {
  if (!regex) return [];
  return Array.from(text.matchAll(regex), (m) => ({ start: m.index, end: m.index + m[0].length }));
}

export const replaceMatch = (text: string, { start, end }: TextMatch, replacement: string) =>
  text.slice(0, start) + replacement + text.slice(end);
