/** Blank out text but keep its line breaks, so source line numbers stay valid. */
export const blank = (text: string) => text.replace(/[^\n]/g, '');

/** Splits on a separator command (e.g. `\and`) only at brace depth 0. */
export function splitTopLevel(text: string, separator: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\\' && depth === 0 && text.startsWith(separator, i) && !/[a-zA-Z]/.test(text[i + separator.length] ?? '')) {
      parts.push(text.slice(start, i));
      i += separator.length - 1;
      start = i + 1;
    } else if (ch === '\\') {
      i++;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
    }
  }
  parts.push(text.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
}

export const splitKeywords = (text: string) =>
  text
    .split(/,|;|\\sep(?![a-zA-Z])/)
    .map((k) => k.replace(/[{}]/g, '').trim())
    .filter(Boolean);
