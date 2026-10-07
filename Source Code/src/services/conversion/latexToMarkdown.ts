/**
 * latexToMarkdown.ts
 * Transpiles LaTeX documents into clean GitHub Flavored Markdown with YAML frontmatter.
 */

import { ConversionStats, ConversionOptions } from './types';

export function transpileLatexToMarkdown(
  latex: string,
  options: ConversionOptions = {}
): { markdown: string; stats: ConversionStats } {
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

  let title = '';
  let author = '';
  let date = '';
  let content = latex;

  // 1. Extract metadata from preamble
  const titleM = content.match(/\\title\{([^}]+)\}/);
  if (titleM) title = titleM[1].trim();

  const authorM = content.match(/\\author\{([^}]+)\}/);
  if (authorM) author = authorM[1].trim();

  const dateM = content.match(/\\date\{([^}]+)\}/);
  if (dateM && !dateM[1].includes('\\today')) date = dateM[1].trim();

  // 2. Isolate document body between \begin{document} and \end{document}
  const docStart = content.indexOf('\\begin{document}');
  const docEnd = content.indexOf('\\end{document}');
  if (docStart !== -1) {
    content = content.substring(docStart + '\\begin{document}'.length, docEnd !== -1 ? docEnd : undefined);
  }

  // Strip \maketitle
  content = content.replace(/\\maketitle/g, '');

  // 3. Extract TikZ diagrams into fenced code blocks
  content = content.replace(/\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}/g, (match) => {
    return `\n\`\`\`latex-tikz\n${match.trim()}\n\`\`\`\n`;
  });

  // 4. Extract lstlisting / verbatim code blocks
  const codeBlockPlaceholders: string[] = [];
  content = content.replace(/\\begin\{lstlisting\}(?:\[([^\]]*)\])?\r?\n([\s\S]*?)\\end\{lstlisting\}/g, (match, opt, code) => {
    stats.codeBlocks++;
    const langM = opt ? opt.match(/language=(\w+)/i) : null;
    const lang = langM ? langM[1].toLowerCase() : '';
    const placeholder = `__CODE_BLOCK_PLACEHOLDER_${codeBlockPlaceholders.length}__`;
    codeBlockPlaceholders.push(`\`\`\`${lang}\n${code.trim()}\n\`\`\``);
    return placeholder;
  });

  content = content.replace(/\\begin\{verbatim\}\r?\n([\s\S]*?)\\end\{verbatim\}/g, (match, code) => {
    stats.codeBlocks++;
    const placeholder = `__CODE_BLOCK_PLACEHOLDER_${codeBlockPlaceholders.length}__`;
    codeBlockPlaceholders.push(`\`\`\`\n${code.trim()}\n\`\`\``);
    return placeholder;
  });

  // 5. Extract multi-line and display equations
  const mathPlaceholders: string[] = [];
  content = content.replace(/\\begin\{(equation\*?|align\*?|gather\*?|multline\*?)\}([\s\S]*?)\\end\{\1\}/g, (match, env, math) => {
    stats.mathBlocks++;
    const placeholder = `__MATH_BLOCK_PLACEHOLDER_${mathPlaceholders.length}__`;
    mathPlaceholders.push(`$$\n${math.trim()}\n$$`);
    return placeholder;
  });

  // 6. Extract Tables (tabular environments)
  content = content.replace(/\\begin\{tabular\}\{([^}]+)\}([\s\S]*?)\\end\{tabular\}/g, (match, colSpec, tableBody) => {
    stats.tables++;
    const cleanSpecs: string[] = colSpec.replace(/[^lcr]/gi, '').split('');
    const rawRows = tableBody.split(/\\\\/);

    const rows: string[][] = [];
    rawRows.forEach((r: string) => {
      const cleaned = r.replace(/\\(hline|toprule|midrule|bottomrule)/g, '').trim();
      if (!cleaned) return;
      // Flatten multicolumn
      const cells = cleaned.split('&').map((c) => {
        let cell = c.trim();
        cell = cell.replace(/\\multicolumn\{\d+\}\{[^}]+\}\{([^}]+)\}/g, '$1');
        return cell;
      });
      rows.push(cells);
    });

    if (rows.length === 0) return '';

    const maxCols = Math.max(cleanSpecs.length, ...rows.map((r) => r.length));
    const headerRow = rows[0];
    while (headerRow.length < maxCols) headerRow.push(`Col ${headerRow.length + 1}`);

    const sepRow = cleanSpecs.slice(0, maxCols).map((s) => {
      if (s.toLowerCase() === 'c') return ':---:';
      if (s.toLowerCase() === 'r') return '---:';
      return ':---';
    });
    while (sepRow.length < maxCols) sepRow.push(':---');

    let mdTable = `| ${headerRow.join(' | ')} |\n| ${sepRow.join(' | ')} |\n`;
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      while (r.length < maxCols) r.push('');
      mdTable += `| ${r.join(' | ')} |\n`;
    }

    return `\n${mdTable}\n`;
  });

  // Strip table wrappers
  content = content.replace(/\\begin\{table\}(?:\[[^\]]*\])?/g, '');
  content = content.replace(/\\end\{table\}/g, '');
  content = content.replace(/\\centering/g, '');

  // 7. Extract Figures & Images
  content = content.replace(/\\begin\{figure\}(?:\[[^\]]*\])?([\s\S]*?)\\end\{figure\}/g, (match, figBody) => {
    stats.figures++;
    const imgM = figBody.match(/\\includegraphics(?:\[[^\]]*\])?\{([^}]+)\}/);
    const capM = figBody.match(/\\caption\{([^}]+)\}/);
    const imgPath = imgM ? imgM[1].trim() : 'figure.png';
    const caption = capM ? capM[1].trim() : '';
    return `\n![${caption}](${imgPath})\n`;
  });

  // 8. Transform Headings
  content = content.replace(/\\(?:part|chapter)\{([^}]+)\}/g, (m, t) => { stats.headings++; return `# ${t.trim()}`; });
  content = content.replace(/\\section\*?\{([^}]+)\}/g, (m, t) => { stats.headings++; return `# ${t.trim()}`; });
  content = content.replace(/\\subsection\*?\{([^}]+)\}/g, (m, t) => { stats.headings++; return `## ${t.trim()}`; });
  content = content.replace(/\\subsubsection\*?\{([^}]+)\}/g, (m, t) => { stats.headings++; return `### ${t.trim()}`; });
  content = content.replace(/\\paragraph\*?\{([^}]+)\}/g, (m, t) => { stats.headings++; return `#### ${t.trim()}`; });
  content = content.replace(/\\subparagraph\*?\{([^}]+)\}/g, (m, t) => { stats.headings++; return `##### ${t.trim()}`; });

  // 9. Table of Contents
  content = content.replace(/\\tableofcontents/g, '[TOC]');

  // 10. Footnotes
  const footnoteDefs: string[] = [];
  content = content.replace(/\\footnote\{([^}]+)\}/g, (match, text) => {
    stats.footnotes++;
    const num = footnoteDefs.length + 1;
    footnoteDefs.push(`[^${num}]: ${text.trim()}`);
    return `[^${num}]`;
  });

  // 11. Links
  content = content.replace(/\\href\{([^}]+)\}\{([^}]+)\}/g, '[$2]($1)');
  content = content.replace(/\\url\{([^}]+)\}/g, '[$1]($1)');

  // 12. Citations & Cross-References
  content = content.replace(/\\cite\{([^}]+)\}/g, (m, key) => { stats.citations++; return `[@${key.trim()}]`; });
  content = content.replace(/\\(?:eq)?ref\{([^}]+)\}/g, '[ref](#$1)');

  // 13. Lists (itemize, enumerate, description)
  content = content.replace(/\\begin\{itemize\}([\s\S]*?)\\end\{itemize\}/g, (match, items) => {
    stats.lists++;
    return items.replace(/\\item(?:\[([^\]]*)\])?\s*([^\n\\]+)/g, (im: string, customLabel: string, text: string) => {
      if (customLabel && customLabel.includes('square')) return `- [ ] ${text.trim()}`;
      if (customLabel && customLabel.includes('boxtimes')) return `- [x] ${text.trim()}`;
      return `- ${text.trim()}`;
    });
  });

  content = content.replace(/\\begin\{enumerate\}([\s\S]*?)\\end\{enumerate\}/g, (match, items) => {
    stats.lists++;
    let counter = 1;
    return items.replace(/\\item\s*([^\n\\]+)/g, (im: string, text: string) => {
      return `${counter++}. ${text.trim()}`;
    });
  });

  content = content.replace(/\\begin\{description\}([\s\S]*?)\\end\{description\}/g, (match, items) => {
    stats.lists++;
    return items.replace(/\\item\[([^\]]+)\]\s*([^\n\\]+)/g, '$1\n: $2\n');
  });

  // 14. Quotes & Quotes
  content = content.replace(/\\begin\{(?:quote|quotation)\}([\s\S]*?)\\end\{(?:quote|quotation)\}/g, (match, text) => {
    return text.trim().split('\n').map((l: string) => `> ${l.trim()}`).join('\n') + '\n';
  });

  // 15. Inline formatting
  content = content.replace(/\\textbf\{([^}]+)\}/g, '**$1**');
  content = content.replace(/\\(?:textit|emph)\{([^}]+)\}/g, '*$1*');
  content = content.replace(/\\underline\{([^}]+)\}/g, '<u>$1</u>');
  content = content.replace(/\\sout\{([^}]+)\}/g, '~~$1~~');
  content = content.replace(/\\texttt\{([^}]+)\}/g, '`$1`');
  content = content.replace(/\\verb\|([^|]+)\|/g, '`$1`');
  content = content.replace(/\\(?:hl|colorbox\{[^}]+\})\{([^}]+)\}/g, '<mark>$1</mark>');
  content = content.replace(/\\textsuperscript\{([^}]+)\}/g, '<sup>$1</sup>');
  content = content.replace(/\\textsubscript\{([^}]+)\}/g, '<sub>$1</sub>');

  // 16. Line breaks and rules
  content = content.replace(/\\hrulefill/g, '---');
  content = content.replace(/\\\\/g, '<br>');

  // 17. Comments
  content = content.replace(/^%(.*)$/gm, (match, comm) => `<!-- ${comm.trim()} -->`);

  // 18. Restore Code Blocks and Math Blocks
  codeBlockPlaceholders.forEach((code, idx) => {
    content = content.replace(`__CODE_BLOCK_PLACEHOLDER_${idx}__`, () => code);
  });
  mathPlaceholders.forEach((math, idx) => {
    content = content.replace(`__MATH_BLOCK_PLACEHOLDER_${idx}__`, () => math);
  });

  // 19. Append Footnote definitions
  if (footnoteDefs.length > 0) {
    content = `${content.trim()}\n\n---\n\n${footnoteDefs.join('\n\n')}\n`;
  }

  // 20. Build YAML frontmatter if title or author is present
  let frontmatter = '';
  if (title || author || date) {
    frontmatter = `---\n`;
    if (title) frontmatter += `title: "${title}"\n`;
    if (author) frontmatter += `author: "${author}"\n`;
    if (date) frontmatter += `date: "${date}"\n`;
    frontmatter += `---\n\n`;
  }

  return {
    markdown: `${frontmatter}${content.trim()}\n`,
    stats,
  };
}
