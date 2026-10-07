/**
 * Utility helper to determine if a document is LaTeX or Markdown
 */
export function isLatexDocument(doc?: { name?: string; content?: string } | null): boolean {
  if (!doc) return false;

  // Check file extension
  if (doc.name) {
    if (/\.(tex|latex|sty|cls|dtx|ins|bib)$/i.test(doc.name)) {
      return true;
    }
    if (/\.(md|markdown|mdown|mkd|txt)$/i.test(doc.name)) {
      return false;
    }
  }

  // Check document content signatures (documentclass, \begin{document}, \section, etc.)
  if (doc.content) {
    const trimmed = doc.content.trim();
    if (
      /\\documentclass/i.test(trimmed) ||
      /\\begin\{(document|article|report|book|IEEEtran)\}/i.test(trimmed) ||
      /\\usepackage/i.test(trimmed)
    ) {
      return true;
    }
  }

  return false;
}
