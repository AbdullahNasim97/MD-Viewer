/**
 * markdownToLatex.ts
 * Transpiles GitHub Flavored Markdown into clean, compilable LaTeX.
 */

import { ConversionStats, ConversionOptions } from './types';

export function transpileMarkdownToLatex(
  markdown: string,
  options: ConversionOptions = {}
): { latex: string; stats: ConversionStats } {
  const stats: ConversionStats = {
    headings: 0,
    tables: 0,
    mathBlocks: 0,
    citations: 0,
    figures: 0,
    codeBlocks: 0,
    footnotes: 0,
    lists: 0,
  };

  const docClass = options.documentClass || 'article';
  let title = 'Untitled Document';
  let author = '';
  let date = '\\today';
  let body = markdown;

  // 1. Extract YAML frontmatter if present
  const frontmatterMatch = body.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (frontmatterMatch) {
    const yaml = frontmatterMatch[1];
    body = body.slice(frontmatterMatch[0].length);

    const titleM = yaml.match(/^title:\s*["']?([^"'\r\n]+)["']?/m);
    if (titleM) title = titleM[1].trim();

    const authorM = yaml.match(/^author:\s*["']?([^"'\r\n]+)["']?/m);
    if (authorM) author = authorM[1].trim();

    const dateM = yaml.match(/^date:\s*["']?([^"'\r\n]+)["']?/m);
    if (dateM) date = dateM[1].trim();
  }

  // 2. Extract footnote definitions [^id]: text
  const footnoteDefs = new Map<string, string>();
  body = body.replace(/^\[\^([^\]]+)\]:\s*([^\r\n]+)$/gm, (match, id, text) => {
    footnoteDefs.set(id, text.trim());
    return '';
  });

  // 3. Transform fenced code blocks before inline formatting
  const codeBlocks: string[] = [];
  body = body.replace(/```(\w*)\r?\n([\s\S]*?)\r?\n```/g, (match, lang, code) => {
    stats.codeBlocks++;
    const placeholder = `__CODE_BLOCK_PLACEHOLDER_${codeBlocks.length}__`;
    if (lang === 'mermaid') {
      codeBlocks.push(`% Mermaid diagram preserved as listing\n\\begin{lstlisting}[caption={Mermaid Diagram}]\n${code}\n\\end{lstlisting}`);
    } else {
      const langParam = lang ? `[language=${lang}]` : '';
      codeBlocks.push(`\\begin{lstlisting}${langParam}\n${code}\n\\end{lstlisting}`);
    }
    return placeholder;
  });

  // 4. Transform display math $$...$$
  const displayMathBlocks: string[] = [];
  body = body.replace(/\$\$([\s\S]*?)\$\$/g, (match, math) => {
    stats.mathBlocks++;
    const placeholder = `__DISPLAY_MATH_PLACEHOLDER_${displayMathBlocks.length}__`;
    displayMathBlocks.push(`\\begin{equation}\n  ${math.trim()}\n\\end{equation}`);
    return placeholder;
  });

  // 5. Transform Tables (GFM pipe tables)
  body = body.replace(/(?:^|\n)(\|[^\n]+\|\r?\n\|[-: |]+\|\r?\n(?:\|[^\n]+\|\r?\n?)+)/g, (match, tableText) => {
    stats.tables++;
    const rows = tableText.trim().split('\n').map((r: string) => r.trim());
    if (rows.length < 2) return match;

    const parseCells = (row: string) =>
      row.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

    const headers = parseCells(rows[0]);
    const alignRow = parseCells(rows[1]);

    const alignments = alignRow.map((a) => {
      if (a.startsWith(':') && a.endsWith(':')) return 'c';
      if (a.endsWith(':')) return 'r';
      return 'l';
    }).join(' ');

    const dataRows = rows.slice(2).map((r: string) => parseCells(r));

    let latexTabular = `\\begin{table}[htbp]\n  \\centering\n  \\begin{tabular}{${alignments}}\n    \\hline\n`;
    latexTabular += `    ${headers.join(' & ')} \\\\ \\hline\n`;
    dataRows.forEach((row: string[]) => {
      latexTabular += `    ${row.join(' & ')} \\\\\n`;
    });
    latexTabular += `    \\hline\n  \\end{tabular}\n\\end{table}`;

    return `\n${latexTabular}\n`;
  });

  // 6. Transform Headings
  body = body.replace(/^######\s+(.+)$/gm, (m, t) => { stats.headings++; return `\\subparagraph{${t.trim()}}`; });
  body = body.replace(/^#####\s+(.+)$/gm, (m, t) => { stats.headings++; return `\\subparagraph{${t.trim()}}`; });
  body = body.replace(/^####\s+(.+)$/gm, (m, t) => { stats.headings++; return `\\paragraph{${t.trim()}}`; });
  body = body.replace(/^###\s+(.+)$/gm, (m, t) => { stats.headings++; return `\\subsubsection{${t.trim()}}`; });
  body = body.replace(/^##\s+(.+)$/gm, (m, t) => { stats.headings++; return `\\subsection{${t.trim()}}`; });
  body = body.replace(/^#\s+(.+)$/gm, (m, t) => { stats.headings++; return `\\section{${t.trim()}}`; });

  // 7. Transform TOC directive
  body = body.replace(/^\[\[?TOC\]\]?$/gim, '\\tableofcontents');

  // 8. Transform Images
  body = body.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, url) => {
    stats.figures++;
    return `\\begin{figure}[htbp]\n  \\centering\n  \\includegraphics[width=\\linewidth]{${url}}\n  \\caption{${alt || 'Image'}}\n\\end{figure}`;
  });

  // 9. Transform Links
  body = body.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
    return `\\href{${url}}{${text}}`;
  });

  // 10. Transform Citations [@key] or \cite{key}
  body = body.replace(/\[@([a-zA-Z0-9_:-]+)\]/g, (match, key) => {
    stats.citations++;
    return `\\cite{${key}}`;
  });

  // 11. Transform Footnote References [^id]
  body = body.replace(/\[\^([^\]]+)\]/g, (match, id) => {
    stats.footnotes++;
    const text = footnoteDefs.get(id) || id;
    return `\\footnote{${text}}`;
  });

  // 12. Transform Blockquotes
  body = body.replace(/^>\s*(.+)$/gm, (match, text) => {
    return `\\begin{quote}\n${text.trim()}\n\\end{quote}`;
  });

  // 13. Transform Task Lists & Regular Lists
  body = body.replace(/^[ \t]*[-*]\s+\[ \]\s+(.+)$/gm, '\\item[$\\square$] $1');
  body = body.replace(/^[ \t]*[-*]\s+\[x\]\s+(.+)$/gim, '\\item[$\\boxtimes$] $1');
  body = body.replace(/^[ \t]*[-*]\s+(.+)$/gm, (match, item) => {
    stats.lists++;
    return `\\item ${item}`;
  });
  body = body.replace(/^[ \t]*\d+\.\s+(.+)$/gm, (match, item) => {
    stats.lists++;
    return `\\item ${item}`;
  });

  // Wrap consecutive \item blocks in itemize
  body = body.replace(/((?:\\item[^\n]+\n?)+)/g, (match) => {
    return `\\begin{itemize}\n${match}\\end{itemize}\n`;
  });

  // 14. Inline formatting
  body = body.replace(/\*\*([^*]+)\*\*/g, '\\textbf{$1}');
  body = body.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '\\textit{$1}');
  body = body.replace(/~~([^~]+)~~/g, '\\sout{$1}');
  body = body.replace(/<u>([^<]+)<\/u>/g, '\\underline{$1}');
  body = body.replace(/<sup>([^<]+)<\/sup>/g, '$^{\\text{$1}}$');
  body = body.replace(/<sub>([^<]+)<\/sub>/g, '$_{\\text{$1}}$');
  body = body.replace(/<mark[^>]*>([^<]+)<\/mark>/g, '\\colorbox{yellow}{$1}');
  body = body.replace(/`([^`]+)`/g, '\\texttt{$1}');

  // 15. Horizontal Rules & Linebreaks
  body = body.replace(/^---$/gm, '\\hrulefill');
  body = body.replace(/<br\s*\/?>/gi, '\\\\');

  // 16. Comments <!-- ... -->
  body = body.replace(/<!--([\s\S]*?)-->/g, (match, comm) => {
    return comm.split('\n').map((l: string) => `% ${l.trim()}`).join('\n');
  });

  // 17. Restore Code Blocks & Math Blocks
  codeBlocks.forEach((code, idx) => {
    body = body.replace(`__CODE_BLOCK_PLACEHOLDER_${idx}__`, () => code);
  });
  displayMathBlocks.forEach((math, idx) => {
    body = body.replace(`__DISPLAY_MATH_PLACEHOLDER_${idx}__`, () => math);
  });

  // 18. Build Complete Compilable LaTeX Document
  const preamble = `\\documentclass{${docClass}}
\\usepackage[utf8]{inputenc}
\\usepackage{amsmath,amssymb}
\\usepackage{graphicx}
\\usepackage[normalem]{ulem}
\\usepackage{hyperref}
\\usepackage{booktabs}
\\usepackage{listings}
\\usepackage{xcolor}

\\title{${title}}
\\author{${author}}
\\date{${date}}

\\begin{document}
\\maketitle
`;

  const fullLatex = `${preamble}\n${body.trim()}\n\n\\end{document}\n`;

  return {
    latex: fullLatex,
    stats,
  };
}
