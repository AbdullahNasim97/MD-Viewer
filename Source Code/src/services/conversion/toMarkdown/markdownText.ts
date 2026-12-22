import { IGNORED_COMMANDS, SIZE_DECLARATIONS, STYLE_DECLARATIONS } from '../../../latex/inline/symbols';

export const WRAPPERS: Record<string, [string, string]> = {
  textbf: ['**', '**'], textit: ['*', '*'], emph: ['*', '*'], textsl: ['*', '*'], sout: ['~~', '~~'], st: ['~~', '~~'],
  underline: ['<u>', '</u>'], uline: ['<u>', '</u>'], ul: ['<u>', '</u>'], hl: ['<mark>', '</mark>'],
  textsubscript: ['<sub>', '</sub>'], textsuperscript: ['<sup>', '</sup>'],
};
export const isDeclaration = (name: string) => IGNORED_COMMANDS.has(name) || name in SIZE_DECLARATIONS || name in STYLE_DECLARATIONS;
export const escapeMarkdown = (ch: string) => (/[*_`<|]/.test(ch) ? `\\${ch}` : ch);

/** Markdown emphasis does not work with spaces just inside the markers */
export const wrap = ([open, close]: [string, string], text: string) =>
  text.trim() ? text.replace(/^(\s*)([\s\S]*?)(\s*)$/, (_all, before, inner, after) => before + open + inner + close + after) : text;

/** Character pairs that LaTeX prints as one mark */
export const LIGATURES = [['---', '—'], ['--', '–'], ['``', '“'], ["''", '”'], ['~', '\u00A0']];

export const plainAddress = (url: string) => url.replace(/\\([%#&_])/g, '$1');
