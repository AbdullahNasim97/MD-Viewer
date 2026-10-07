export type CompletionKind = 'command' | 'environment' | 'citation' | 'reference' | 'math' | 'snippet';

export interface CompletionItem {
  label: string;
  insertText: string;
  cursorOffset?: number; // relative backwards offset from end of insertText, e.g. -1 to place cursor inside {}
  kind: CompletionKind;
  detail: string;
  documentation?: string;
}

// Built-in LaTeX Commands catalog
export const LATEX_COMMANDS: CompletionItem[] = [
  // Document Structure
  { label: '\\section{}', insertText: '\\section{}', cursorOffset: -1, kind: 'command', detail: 'Section Heading', documentation: 'Top-level numbered section heading.' },
  { label: '\\subsection{}', insertText: '\\subsection{}', cursorOffset: -1, kind: 'command', detail: 'Subsection Heading', documentation: 'Second-level numbered heading.' },
  { label: '\\subsubsection{}', insertText: '\\subsubsection{}', cursorOffset: -1, kind: 'command', detail: 'Subsubsection Heading', documentation: 'Third-level heading.' },
  { label: '\\paragraph{}', insertText: '\\paragraph{}', cursorOffset: -1, kind: 'command', detail: 'Paragraph Heading', documentation: 'Inline bold paragraph title.' },
  { label: '\\tableofcontents', insertText: '\\tableofcontents\n', kind: 'command', detail: 'Table of Contents', documentation: 'Generates document table of contents.' },
  { label: '\\newpage', insertText: '\\newpage\n', kind: 'command', detail: 'Page Break', documentation: 'Forces a new page break.' },
  { label: '\\vspace{}', insertText: '\\vspace{}', cursorOffset: -1, kind: 'command', detail: 'Vertical Space', documentation: 'Adds vertical whitespace e.g. 1em, 10pt.' },
  { label: '\\hspace{}', insertText: '\\hspace{}', cursorOffset: -1, kind: 'command', detail: 'Horizontal Space', documentation: 'Adds horizontal whitespace.' },

  // Citations & Cross-References
  { label: '\\cite{}', insertText: '\\cite{}', cursorOffset: -1, kind: 'citation', detail: 'Insert Citation', documentation: 'Reference a bibliography entry by key e.g. \\cite{vaswani2017}.' },
  { label: '\\ref{}', insertText: '\\ref{}', cursorOffset: -1, kind: 'reference', detail: 'Cross Reference', documentation: 'Refer to a section, figure, or table label.' },
  { label: '\\eqref{}', insertText: '\\eqref{}', cursorOffset: -1, kind: 'reference', detail: 'Equation Reference', documentation: 'Refer to an equation with automatic parentheses (1).' },
  { label: '\\label{}', insertText: '\\label{}', cursorOffset: -1, kind: 'reference', detail: 'Anchor Label', documentation: 'Create a cross-referencing anchor.' },
  { label: '\\footnote{}', insertText: '\\footnote{}', cursorOffset: -1, kind: 'command', detail: 'Footnote', documentation: 'Inserts a numbered footnote at page bottom.' },
  { label: '\\marginpar{}', insertText: '\\marginpar{}', cursorOffset: -1, kind: 'command', detail: 'Margin Note', documentation: 'Places an annotation in the page margin.' },
  { label: '\\listoffigures', insertText: '\\listoffigures\n', kind: 'command', detail: 'List of Figures', documentation: 'Generates auto-indexed list of all figures.' },
  { label: '\\listoftables', insertText: '\\listoftables\n', kind: 'command', detail: 'List of Tables', documentation: 'Generates auto-indexed list of all tables.' },
  { label: '\\printindex', insertText: '\\printindex\n', kind: 'command', detail: 'Print Index', documentation: 'Compiles and outputs the alphabetical index.' },
  { label: '\\printglossary', insertText: '\\printglossary\n', kind: 'command', detail: 'Print Glossary', documentation: 'Compiles and outputs glossary and acronym terms.' },

  // Typography & Text Formatting
  { label: '\\textbf{}', insertText: '\\textbf{}', cursorOffset: -1, kind: 'command', detail: 'Bold Text', documentation: 'Formats enclosed text in bold weight.' },
  { label: '\\textit{}', insertText: '\\textit{}', cursorOffset: -1, kind: 'command', detail: 'Italic Text', documentation: 'Formats enclosed text in italic slant.' },
  { label: '\\emph{}', insertText: '\\emph{}', cursorOffset: -1, kind: 'command', detail: 'Emphasis', documentation: 'Context-sensitive emphasis.' },
  { label: '\\underline{}', insertText: '\\underline{}', cursorOffset: -1, kind: 'command', detail: 'Underline Text', documentation: 'Underlines enclosed text.' },
  { label: '\\sout{}', insertText: '\\sout{}', cursorOffset: -1, kind: 'command', detail: 'Strikethrough', documentation: 'Draws a line through obsolete text.' },
  { label: '\\texttt{}', insertText: '\\texttt{}', cursorOffset: -1, kind: 'command', detail: 'Typewriter / Code', documentation: 'Monospace typewriter font.' },
  { label: '\\textsc{}', insertText: '\\textsc{}', cursorOffset: -1, kind: 'command', detail: 'Small Capitals', documentation: 'Renders text in small caps.' },
  { label: '\\textcolor{}{}', insertText: '\\textcolor{blue}{}', cursorOffset: -1, kind: 'command', detail: 'Font Color', documentation: 'Sets text color e.g. red, blue, green.' },
  { label: '\\hl{}', insertText: '\\hl{}', cursorOffset: -1, kind: 'command', detail: 'Highlight Text', documentation: 'Highlights text with a colored background.' },
  { label: '\\Huge{}', insertText: '\\Huge{}', cursorOffset: -1, kind: 'command', detail: 'Huge Font Size', documentation: 'Largest document font size.' },
  { label: '\\large{}', insertText: '\\large{}', cursorOffset: -1, kind: 'command', detail: 'Large Font Size', documentation: 'Standard large heading/callout font size.' },
  { label: '\\small{}', insertText: '\\small{}', cursorOffset: -1, kind: 'command', detail: 'Small Font Size', documentation: 'Small font size for captions and notes.' },
  { label: '\\tiny{}', insertText: '\\tiny{}', cursorOffset: -1, kind: 'command', detail: 'Tiny Font Size', documentation: 'Smallest font size.' },
  { label: '\\watermark{}', insertText: '\\watermark{DRAFT}\n', kind: 'command', detail: 'Watermark', documentation: 'Renders semi-transparent background watermark.' },
  { label: '\\linespread{}', insertText: '\\linespread{1.5}\n', kind: 'command', detail: 'Line Spacing', documentation: 'Sets vertical line height multiplier.' },

  // Environments
  {
    label: '\\begin{equation}',
    insertText: '\\begin{equation}\n  \n\\end{equation}',
    cursorOffset: -16,
    kind: 'environment',
    detail: 'Numbered Equation',
    documentation: 'Display math environment with automatic equation numbering.'
  },
  {
    label: '\\begin{align}',
    insertText: '\\begin{align}\n  &= \n\\end{align}',
    cursorOffset: -13,
    kind: 'environment',
    detail: 'Aligned Equations',
    documentation: 'Multi-line display math with alignment anchor (&).'
  },
  {
    label: '\\begin{figure}',
    insertText: '\\begin{figure}[htbp]\n  \\centering\n  \\includegraphics[width=\\columnwidth]{figure.png}\n  \\caption{Caption text}\n  \\label{fig:my_figure}\n\\end{figure}',
    cursorOffset: -66,
    kind: 'environment',
    detail: 'Figure Float',
    documentation: 'Standard floating figure with graphic, caption, and label.'
  },
  {
    label: '\\begin{table}',
    insertText: '\\begin{table}[htbp]\n  \\caption{Table Caption}\n  \\label{tab:my_table}\n  \\centering\n  \\begin{tabular}{l c r}\n    \\hline\n    Header 1 & Header 2 & Header 3 \\\\\n    \\hline\n    Val 1 & Val 2 & Val 3 \\\\\n    \\hline\n  \\end{tabular}\n\\end{table}',
    cursorOffset: -100,
    kind: 'environment',
    detail: 'Publication Table',
    documentation: 'Table float with tabular grid and publication rules.'
  },
  {
    label: '\\begin{itemize}',
    insertText: '\\begin{itemize}\n  \\item \n\\end{itemize}',
    cursorOffset: -15,
    kind: 'environment',
    detail: 'Bulleted List',
    documentation: 'Unordered itemized list.'
  },
  {
    label: '\\begin{enumerate}',
    insertText: '\\begin{enumerate}\n  \\item \n\\end{enumerate}',
    cursorOffset: -17,
    kind: 'environment',
    detail: 'Numbered List',
    documentation: 'Ordered numbered list.'
  },
  {
    label: '\\begin{abstract}',
    insertText: '\\begin{abstract}\n  \n\\end{abstract}',
    cursorOffset: -16,
    kind: 'environment',
    detail: 'Abstract Block',
    documentation: 'Academic paper summary abstract.'
  },

  // Math Commands & Symbols
  { label: '\\frac{}{}', insertText: '\\frac{}{}', cursorOffset: -3, kind: 'math', detail: 'Fraction', documentation: '\\frac{numerator}{denominator}' },
  { label: '\\sqrt{}', insertText: '\\sqrt{}', cursorOffset: -1, kind: 'math', detail: 'Square Root', documentation: '\\sqrt{x}' },
  { label: '\\sum_{}^{}', insertText: '\\sum_{i=1}^{n}', kind: 'math', detail: 'Summation Operator', documentation: 'Summation with limits.' },
  { label: '\\int_{}^{}', insertText: '\\int_{0}^{\\infty}', kind: 'math', detail: 'Integral Operator', documentation: 'Definite integral.' },
  { label: '\\prod_{}^{}', insertText: '\\prod_{i=1}^{n}', kind: 'math', detail: 'Product Operator', documentation: 'Product operator with limits.' },
  { label: '\\alpha', insertText: '\\alpha', kind: 'math', detail: 'Greek α', documentation: 'Greek letter alpha' },
  { label: '\\beta', insertText: '\\beta', kind: 'math', detail: 'Greek β', documentation: 'Greek letter beta' },
  { label: '\\gamma', insertText: '\\gamma', kind: 'math', detail: 'Greek γ', documentation: 'Greek letter gamma' },
  { label: '\\delta', insertText: '\\delta', kind: 'math', detail: 'Greek δ', documentation: 'Greek letter delta' },
  { label: '\\epsilon', insertText: '\\epsilon', kind: 'math', detail: 'Greek ε', documentation: 'Greek letter epsilon' },
  { label: '\\theta', insertText: '\\theta', kind: 'math', detail: 'Greek θ', documentation: 'Greek letter theta' },
  { label: '\\lambda', insertText: '\\lambda', kind: 'math', detail: 'Greek λ', documentation: 'Greek letter lambda' },
  { label: '\\mu', insertText: '\\mu', kind: 'math', detail: 'Greek μ', documentation: 'Greek letter mu' },
  { label: '\\pi', insertText: '\\pi', kind: 'math', detail: 'Greek π', documentation: 'Greek letter pi' },
  { label: '\\sigma', insertText: '\\sigma', kind: 'math', detail: 'Greek σ', documentation: 'Greek letter sigma' },
  { label: '\\omega', insertText: '\\omega', kind: 'math', detail: 'Greek ω', documentation: 'Greek letter omega' },
  { label: '\\infty', insertText: '\\infty', kind: 'math', detail: 'Infinity ∞', documentation: 'Infinity symbol' },
  { label: '\\partial', insertText: '\\partial', kind: 'math', detail: 'Partial Derivative ∂', documentation: 'Partial derivative operator' },
  { label: '\\nabla', insertText: '\\nabla', kind: 'math', detail: 'Nabla / Del ∇', documentation: 'Vector gradient del operator' },
  { label: '\\leq', insertText: '\\leq', kind: 'math', detail: 'Less than or Equal ≤', documentation: 'Relation ≤' },
  { label: '\\geq', insertText: '\\geq', kind: 'math', detail: 'Greater than or Equal ≥', documentation: 'Relation ≥' },
  { label: '\\neq', insertText: '\\neq', kind: 'math', detail: 'Not Equal ≠', documentation: 'Relation ≠' },
  { label: '\\approx', insertText: '\\approx', kind: 'math', detail: 'Approximately ≈', documentation: 'Relation ≈' },
  { label: '\\in', insertText: '\\in', kind: 'math', detail: 'Element Of ∈', documentation: 'Set membership ∈' },
  { label: '\\times', insertText: '\\times', kind: 'math', detail: 'Times Operator ×', documentation: 'Multiplication sign' },
  { label: '\\cdot', insertText: '\\cdot', kind: 'math', detail: 'Center Dot ·', documentation: 'Multiplication dot' },

  // Preamble & Packages
  { label: '\\usepackage{}', insertText: '\\usepackage{}', cursorOffset: -1, kind: 'command', detail: 'Include Package', documentation: 'Imports a LaTeX package.' },
  { label: '\\documentclass{}', insertText: '\\documentclass[conference]{IEEEtran}', kind: 'command', detail: 'Document Class', documentation: 'Sets document class layout.' },
  { label: '\\title{}', insertText: '\\title{}', cursorOffset: -1, kind: 'command', detail: 'Paper Title', documentation: 'Sets paper title.' },
  { label: '\\author{}', insertText: '\\author{}', cursorOffset: -1, kind: 'command', detail: 'Author Name', documentation: 'Sets paper author(s).' },
  { label: '\\maketitle', insertText: '\\maketitle\n', kind: 'command', detail: 'Render Title Block', documentation: 'Outputs the title, authors, and date header.' },
];

// Built-in Markdown Snippets catalog
export const MARKDOWN_SNIPPETS: CompletionItem[] = [
  { label: '# Heading 1', insertText: '# ', kind: 'snippet', detail: 'Level 1 Heading', documentation: 'Top-level markdown heading.' },
  { label: '## Heading 2', insertText: '## ', kind: 'snippet', detail: 'Level 2 Heading', documentation: 'Second-level section heading.' },
  { label: '### Heading 3', insertText: '### ', kind: 'snippet', detail: 'Level 3 Heading', documentation: 'Subsection heading.' },
  { label: '[Link Text](url)', insertText: '[Link Text](url)', cursorOffset: -5, kind: 'snippet', detail: 'Hyperlink', documentation: 'Markdown hyperlink.' },
  { label: '![Alt Text](image.png)', insertText: '![Alt Text](image.png)', cursorOffset: -11, kind: 'snippet', detail: 'Image Graphic', documentation: 'Markdown embedded image.' },
  { label: '```python Code Block', insertText: '```python\n\n```', cursorOffset: -4, kind: 'snippet', detail: 'Python Code Block', documentation: 'Fenced code block with Python syntax highlighting.' },
  { label: '```latex Math/Latex Block', insertText: '```latex\n\n```', cursorOffset: -4, kind: 'snippet', detail: 'LaTeX Code Block', documentation: 'Fenced code block with LaTeX syntax highlighting.' },
  { label: '```typescript Code Block', insertText: '```typescript\n\n```', cursorOffset: -4, kind: 'snippet', detail: 'TypeScript Code Block', documentation: 'Fenced code block with TypeScript highlighting.' },
  { label: '$$ Display Math $$', insertText: '$$\n  \n$$', cursorOffset: -3, kind: 'math', detail: 'Display Equation', documentation: 'KaTeX display equation block.' },
  { label: '$ Inline Math $', insertText: '$  $', cursorOffset: -2, kind: 'math', detail: 'Inline Math', documentation: 'KaTeX inline math formula.' },
  { label: '> Blockquote', insertText: '> ', kind: 'snippet', detail: 'Blockquote Callout', documentation: 'Indented blockquote or note.' },
  { label: '- [ ] Task Checklist', insertText: '- [ ] ', kind: 'snippet', detail: 'Interactive Checklist', documentation: 'GFM task item.' },
  { label: '| Table Grid |', insertText: '| Column 1 | Column 2 |\n| :--- | :--- |\n| Val 1 | Val 2 |', kind: 'snippet', detail: 'GFM Table', documentation: 'Standard markdown table.' },
];

/**
 * Extracts citation keys from the document content (\bibitem{key} or @article{key,)
 */
export const extractCitationsFromContent = (content: string): CompletionItem[] => {
  const items: CompletionItem[] = [];
  const seenKeys = new Set<string>();

  // 1. Match \bibitem[...]{key} or \bibitem{key}
  const bibitemRegex = /\\bibitem(?:\[[^\]]*\])?\{([^}]+)\}(.*)/g;
  let match;
  while ((match = bibitemRegex.exec(content)) !== null) {
    const key = match[1].trim();
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      const snippet = (match[2] || '').replace(/\\[a-zA-Z]+/g, '').trim().substring(0, 50);
      items.push({
        label: `\\cite{${key}}`,
        insertText: `\\cite{${key}}`,
        kind: 'citation',
        detail: `[Cite] ${key}`,
        documentation: snippet ? `${snippet}...` : `Citation key: ${key}`,
      });
    }
  }

  // 2. Match BibTeX entries: @article{key, or @book{key,
  const bibtexRegex = /@([a-zA-Z]+)\s*\{\s*([^,]+),/g;
  while ((match = bibtexRegex.exec(content)) !== null) {
    const type = match[1];
    const key = match[2].trim();
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      items.push({
        label: `\\cite{${key}}`,
        insertText: `\\cite{${key}}`,
        kind: 'citation',
        detail: `@${type} {${key}}`,
        documentation: `BibTeX ${type} entry: ${key}`,
      });
    }
  }

  return items;
};

/**
 * Extracts \label{...} anchors from document
 */
export const extractLabelsFromContent = (content: string): CompletionItem[] => {
  const items: CompletionItem[] = [];
  const seenLabels = new Set<string>();

  const labelRegex = /\\label\{([^}]+)\}/g;
  let match;
  while ((match = labelRegex.exec(content)) !== null) {
    const key = match[1].trim();
    if (!seenLabels.has(key)) {
      seenLabels.add(key);
      items.push({
        label: `\\ref{${key}}`,
        insertText: `\\ref{${key}}`,
        kind: 'reference',
        detail: `[Ref] ${key}`,
        documentation: `Cross-reference target for ${key}`,
      });
      if (key.startsWith('eq:') || key.startsWith('eqn:')) {
        items.push({
          label: `\\eqref{${key}}`,
          insertText: `\\eqref{${key}}`,
          kind: 'reference',
          detail: `[EqRef] (${key})`,
          documentation: `Equation reference with parentheses for ${key}`,
        });
      }
    }
  }

  return items;
};
