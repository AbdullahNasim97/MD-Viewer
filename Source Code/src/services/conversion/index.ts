import { isLatexDocument } from '../../utils/formatDetector';
import { auditLatexToMarkdownFidelity, auditMarkdownToLatexFidelity } from './fidelityAuditor';
import { latexToMarkdown } from './toMarkdown/latexToMarkdown';
import { markdownToLatex } from './toLatex/markdownToLatex';
import { ConversionResult } from './types';

export * from './types';

/** Converts Markdown to LaTeX or LaTeX to Markdown, and lists what could not be kept */
export function convertDocument(content: string, name?: string): ConversionResult {
  if (isLatexDocument({ name, content })) {
    const { text, stats } = latexToMarkdown(content);
    return { targetContent: text, sourceFormat: 'latex', targetFormat: 'markdown', warnings: auditLatexToMarkdownFidelity(content), stats };
  }
  const { text, stats } = markdownToLatex(content);
  return { targetContent: text, sourceFormat: 'markdown', targetFormat: 'latex', warnings: auditMarkdownToLatexFidelity(content), stats };
}
