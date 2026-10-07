/**
 * parityConverter.ts
 * High-level coordinator for Markdown ↔ LaTeX bidirectional conversion and fidelity auditing.
 */

import { ConversionResult, ConversionOptions } from './types';
import { auditMarkdownToLatexFidelity, auditLatexToMarkdownFidelity } from './fidelityAuditor';
import { transpileMarkdownToLatex } from './markdownToLatex';
import { transpileLatexToMarkdown } from './latexToMarkdown';
import { isLatexDocument } from '../../utils/formatDetector';

export function convertDocument(
  sourceContent: string,
  fileName?: string,
  options: ConversionOptions = {}
): ConversionResult {
  const isLatex = options.targetFormat
    ? options.targetFormat === 'markdown' // if target is markdown, source is latex
    : isLatexDocument({ name: fileName, content: sourceContent });

  if (isLatex) {
    // Converting LaTeX -> Markdown
    const warnings = auditLatexToMarkdownFidelity(sourceContent);
    const { markdown, stats } = transpileLatexToMarkdown(sourceContent, options);

    return {
      targetContent: markdown,
      sourceFormat: 'latex',
      targetFormat: 'markdown',
      warnings,
      stats,
    };
  } else {
    // Converting Markdown -> LaTeX
    const warnings = auditMarkdownToLatexFidelity(sourceContent);
    const { latex, stats } = transpileMarkdownToLatex(sourceContent, options);

    return {
      targetContent: latex,
      sourceFormat: 'markdown',
      targetFormat: 'latex',
      warnings,
      stats,
    };
  }
}
