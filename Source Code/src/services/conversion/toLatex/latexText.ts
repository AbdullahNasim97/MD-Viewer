const SPECIAL: Record<string, string> = {
  '\\': '\\textbackslash{}',
  '~': '\\textasciitilde{}',
  '^': '\\textasciicircum{}',
  '&': '\\&',
  '%': '\\%',
  $: '\\$',
  '#': '\\#',
  _: '\\_',
  '{': '\\{',
  '}': '\\}',
};

/** Writes plain text so LaTeX prints it as it is */
export const escapeLatex = (text: string) => text.replace(/[\\~^&%$#_{}]/g, (ch) => SPECIAL[ch]);

/** In a link target only these have a meaning; braces would end the argument */
export const escapeUrl = (url: string) => url.replace(/[%#&{}]/g, (ch) => (/[{}]/.test(ch) ? encodeURIComponent(ch) : `\\${ch}`));

const KEPT_RE = /\[@([\w:-]+)\]|(\\(?:cite[a-z]*|ref|eqref|label)\{[^{}]*\})/g;

/** Escapes text but keeps [@citations] and the LaTeX references people write in Markdown */
export function convertText(text: string, onCitation: () => void): string {
  let out = '';
  let last = 0;
  for (const match of text.matchAll(KEPT_RE)) {
    out += escapeLatex(text.slice(last, match.index));
    if (match[1] || match[2].startsWith('\\cite')) onCitation();
    out += match[1] ? `\\cite{${match[1]}}` : match[2];
    last = match.index + match[0].length;
  }
  return out + escapeLatex(text.slice(last));
}
