import type { ConversionWarning } from './types';

type Rule = [id: string, pattern: RegExp, severity: ConversionWarning['severity'], feature: string, message: string];

const LATEX_RULES: Rule[] = [
  ['merged-cells', /\\multi(?:column|row)\{/, 'warning', 'Merged table cells', 'Markdown tables cannot merge cells, so check that the columns still line up.'],
  ['aligned-equations', /\\begin\{(?:align|gather|alignat|multline)\*?\}/, 'info', 'Aligned equations', 'Kept as display math, without separate equation numbers.'],
  ['drawing', /\\begin\{(?:tikzpicture|pgfplots|axis)\}/, 'warning', 'TikZ drawing', 'Markdown cannot draw it. The source is kept as a code block; an exported image would show.'],
  ['macro', /^\s*\\(?:(?:re)?newcommand|def|newenvironment)\b/, 'info', 'Macro definition', 'Its uses are expanded where possible, and the definition is left out.'],
  ['include', /\\(?:input|include)\{[^}]+\}/, 'warning', 'Included file', 'The text of the other file is not added.'],
  ['page-style', /\\(?:geometry|linespread|pagestyle|thispagestyle)\{/, 'info', 'Page layout', 'Markdown has no margins, line spacing or page styles.'],
];

const MARKDOWN_RULES: Rule[] = [
  ['html', /<(?:div|span|p|table|tr|td|style|iframe|details|img)\b[^>]*>/i, 'warning', 'HTML', 'LaTeX cannot use HTML, so the tags are left out.'],
];

function audit(content: string, rules: Rule[], fence?: Rule): ConversionWarning[] {
  let isInCode = false;
  return content.split('\n').flatMap((text, index): ConversionWarning[] => {
    let active = rules;
    if (fence && /^\s*(?:```|~~~)/.test(text)) {
      isInCode = !isInCode;
      active = isInCode ? [fence] : [];
    } else if (isInCode) return [];
    const line = index + 1;
    return active
      .filter(([, pattern]) => pattern.test(text))
      .map(([id, , severity, feature, message]) => ({ id: `${id}-${line}`, line, severity, feature, message }));
  });
}

const MERMAID: Rule = ['mermaid', /mermaid/i, 'warning', 'Mermaid diagram', 'LaTeX cannot draw it, so the source is kept as a code listing.'];

export const auditLatexToMarkdownFidelity = (content: string) => audit(content, LATEX_RULES);
export const auditMarkdownToLatexFidelity = (content: string) => audit(content, MARKDOWN_RULES, MERMAID);
