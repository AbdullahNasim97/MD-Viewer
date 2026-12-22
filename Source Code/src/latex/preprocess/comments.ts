/** Only the line breaks of a removed passage, so that line numbers keep matching the source */
export const lineBreaks = (text: string) => text.replace(/[^\n]/g, '');

const VERBATIM_RE = /(\\begin\{(verbatim|lstlisting)\*?\}[^\n]*\n)([\s\S]*?)(?=\\end\{\2\*?\})|()()(\\verb\*?([^a-zA-Z\s*])[^\n]*?\7)/g;

/** Hides code from the steps that would read a % or a command in it as LaTeX */
export function hideVerbatim(text: string) {
  const hidden: string[] = [];
  const visible = text.replace(VERBATIM_RE, (_all, begin = '', _env, body, _e1, _e2, inline) => {
    const code = body ?? inline;
    hidden.push(code);
    return `${begin}\u0001${hidden.length - 1}\u0001${lineBreaks(code)}`;
  });
  const restore = (processed: string) =>
    processed.replace(/\u0001(\d+)\u0001(\n*)/g, (_all, index: string, breaks: string) => {
      const code = hidden[Number(index)];
      return code + breaks.slice(lineBreaks(code).length);
    });
  return { visible, restore };
}

/** Removes % comments, comment environments and \iffalse blocks */
export function removeComments(text: string): string {
  return text
    .replace(/\\begin\{comment\}[\s\S]*?(?:\\end\{comment\}|$)/g, lineBreaks)
    .split('\n')
    .map((line) => {
      const code = line.replace(/(?<!\\)((?:\\\\)*)%.*$/, '$1');
      // A line with only a comment does not end the paragraph the way an empty line does
      return code !== line && !code.trim() ? '\\relax' : code;
    })
    .join('\n')
    .replace(/\\iffalse\b[\s\S]*?\\fi\b/g, lineBreaks);
}
