/**
 * fidelityAuditor.ts
 * Audits documents prior to conversion and detects constructs that degrade gracefully
 * or lose structural fidelity across Markdown ↔ LaTeX mode transitions.
 */

import { ConversionWarning } from './types';

export function auditLatexToMarkdownFidelity(content: string): ConversionWarning[] {
  const warnings: ConversionWarning[] = [];
  const lines = content.split('\n');

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;

    // 1. Table cell merges (\multicolumn / \multirow)
    if (/\\multicolumn\{/i.test(line) || /\\multirow\{/i.test(line)) {
      warnings.push({
        id: `table-merge-${lineNum}`,
        line: lineNum,
        feature: 'Table Cell Merges',
        message: 'Markdown pipe tables do not support cell merging (\\multicolumn/\\multirow). Merged cells will be flattened into individual cells.',
        severity: 'warning',
        suggestedAction: 'Review the generated Markdown table to ensure data columns align correctly.',
        originalSnippet: line.trim(),
      });
    }

    // 2. Multi-line Equation Alignments (\begin{align}, \begin{gather}, \begin{alignat})
    if (/\\begin\{(align\*?|gather\*?|alignat\*?|multline\*?)\}/i.test(line)) {
      warnings.push({
        id: `equation-align-${lineNum}`,
        line: lineNum,
        feature: 'Multi-Line Aligned Equations',
        message: 'LaTeX multi-line equation environments (align/gather) have no standard equivalent in Markdown and will be converted into centered display math ($$).',
        severity: 'info',
        suggestedAction: 'Verify equation alignment & symbols in KaTeX preview.',
        originalSnippet: line.trim(),
      });
    }

    // 3. Vector Graphics & TikZ Diagrams (\begin{tikzpicture}, \begin{pgfplots})
    if (/\\begin\{tikzpicture\}/i.test(line) || /\\begin\{pgfplots\}/i.test(line)) {
      warnings.push({
        id: `tikz-diagram-${lineNum}`,
        line: lineNum,
        feature: 'TikZ / PGFPlots Vector Graphics',
        message: 'TikZ and PGFPlots vector graphics cannot be interpreted by standard Markdown renderers. Preserved as a fenced code block.',
        severity: 'warning',
        suggestedAction: 'Consider exporting the TikZ diagram as an SVG or PNG image for use in Markdown.',
        originalSnippet: line.trim(),
      });
    }

    // 4. Custom LaTeX Macros & Definitions (\newcommand, \def, \renewcommand)
    if (/\\(newcommand|renewcommand|def|newenvironment)\b/i.test(line)) {
      warnings.push({
        id: `macro-def-${lineNum}`,
        line: lineNum,
        feature: 'Custom Macros & Environments',
        message: 'Custom macro definitions (\\newcommand/\\def) cannot be retained in Markdown. Macro calls are inlined where possible.',
        severity: 'info',
        suggestedAction: 'Check body text where custom macros were expanded.',
        originalSnippet: line.trim(),
      });
    }

    // 5. Multi-File Document Includes (\input, \include)
    if (/\\(input|include)\{([^}]+)\}/i.test(line)) {
      const match = line.match(/\\(input|include)\{([^}]+)\}/);
      warnings.push({
        id: `multi-file-${lineNum}`,
        line: lineNum,
        feature: 'Multi-File Includes',
        message: `LaTeX multi-file directive \\${match?.[1]}{${match?.[2]}} has no native Markdown equivalent.`,
        severity: 'warning',
        suggestedAction: 'Manually merge referenced content or maintain separate Markdown files.',
        originalSnippet: line.trim(),
      });
    }

    // 6. Page Geometry & Styling Controls (\geometry, \linespread, \pagestyle)
    if (/\\(geometry|linespread|pagestyle|thispagestyle)\{/i.test(line)) {
      warnings.push({
        id: `page-geometry-${lineNum}`,
        line: lineNum,
        feature: 'Page Geometry & Styling Controls',
        message: 'Page margins, line spacing multipliers, and header/footer styles do not exist in Markdown and are omitted.',
        severity: 'info',
        suggestedAction: 'Use the editor theme settings to adjust line height and content width.',
        originalSnippet: line.trim(),
      });
    }
  });

  return warnings;
}

export function auditMarkdownToLatexFidelity(content: string): ConversionWarning[] {
  const warnings: ConversionWarning[] = [];
  const lines = content.split('\n');

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;

    // 1. Mermaid Diagrams in Markdown
    if (/^```mermaid/i.test(line.trim())) {
      warnings.push({
        id: `mermaid-diagram-${lineNum}`,
        line: lineNum,
        feature: 'Mermaid Diagrams',
        message: 'Mermaid diagram blocks are rendered via JavaScript in Markdown and do not have native LaTeX compilation support without external CLI tools.',
        severity: 'warning',
        suggestedAction: 'Converted as an informative comment and lstlisting block in LaTeX.',
        originalSnippet: line.trim(),
      });
    }

    // 2. Raw HTML tags
    if (/<(div|span|p|table|tr|td|style|iframe)[^>]*>/i.test(line) && !/<\/?(u|sup|sub|mark)>/i.test(line)) {
      warnings.push({
        id: `raw-html-${lineNum}`,
        line: lineNum,
        feature: 'Raw Embedded HTML',
        message: 'Raw HTML tags in Markdown cannot be directly parsed by the LaTeX compiler.',
        severity: 'warning',
        suggestedAction: 'Review converted output to ensure raw HTML was safely adapted or stripped.',
        originalSnippet: line.trim(),
      });
    }
  });

  return warnings;
}
