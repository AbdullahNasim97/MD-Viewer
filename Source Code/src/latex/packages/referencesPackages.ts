import type { LatexPackage } from './types';

export const REFERENCES_PACKAGES: LatexPackage[] = [
  {
    name: 'natbib', category: 'Bibliography',
    description: 'Flexible author-year or numeric citation styles with customizable formatting.',
    details: 'Provides \\citep{} and \\citet{} commands supporting both author-date and numeric citation modes with flexible parentheses and delimiter customization.',
  },
  {
    name: 'biblatex', category: 'Bibliography', defaultOptions: 'style=numeric,backend=biber',
    description: 'Modern, highly customizable bibliography management (typically paired with the biber backend).',
    details: 'Next-generation bibliography framework supporting fine-grained data fields, sorting rules, and UTF-8 citation data.',
  },
  {
    name: 'cite', category: 'Bibliography',
    description: 'Compresses and sorts multiple numeric citations (e.g., [1-3] instead of [1,2,3]).',
    details: 'Automatically groups and orders consecutive numeric citations into cleanly condensed ranges like [1-4, 7].',
  },
  {
    name: 'listings', category: 'Code Listings',
    description: 'Syntax-highlighted, formatted source code blocks with line numbers.',
    details: 'Formats source code with syntax highlighting, language parsers, line numbering, custom keywords, and background frames via \\begin{lstlisting}.',
  },
  {
    name: 'minted', category: 'Code Listings',
    description: 'Syntax highlighting via Pygments (requires shell-escape at compile time), generally higher-quality highlighting than listings.',
    details: 'Leverages the Python Pygments highlighter for superior token coloring and broad language grammar support.',
  },
  {
    name: 'hyperref', category: 'Hyperlinks & Metadata', defaultOptions: 'colorlinks=true,linkcolor=blue,citecolor=blue,urlcolor=blue',
    description: 'Makes cross-references, citations, TOC entries, and URLs clickable links; also sets PDF metadata (title, author).',
    details: 'Transforms \\ref, \\cite, \\url, and table of contents entries into clickable links while embedding PDF document properties.',
  },
  {
    name: 'url', category: 'Hyperlinks & Metadata',
    description: 'Properly typesets URLs with line-breaking at appropriate points.',
    details: 'Typesets web addresses in monospace font (\\url{...}) and smartly breaks URLs at punctuation points without creating broken links.',
  },
  {
    name: 'bookmark', category: 'Hyperlinks & Metadata',
    description: 'Improves PDF bookmark/outline generation (usually used alongside hyperref).',
    details: "A faster, more dynamic replacement for hyperref's PDF outline engine with custom color, font style, and level controls for bookmarks.",
  },
  {
    name: 'xcolor', category: 'Utility', defaultOptions: 'dvipsnames',
    description: 'Named and custom (RGB/CMYK/HSB) color support for text, backgrounds, and rules.',
    details: 'Extends LaTeX color capabilities with 68 predefined color names, color mixing (e.g. blue!40!white), and table row shading.',
  },
  {
    name: 'enumitem', category: 'Utility',
    description: 'Fine-grained customization of list spacing, labels, and indentation.',
    details: 'Customizes enumerate, itemize, and description list formats (e.g. \\begin{enumerate}[label=(\\alph*)], topsep, itemsep).',
  },
  {
    name: 'xspace', category: 'Utility',
    description: 'Smart spacing after custom commands so they behave like normal words.',
    details: 'Inspects following punctuation to decide whether to insert a space after a parameterless macro invocation.',
  },
  {
    name: 'comment', category: 'Utility',
    description: 'Define large commented-out blocks of source that are excluded from compilation.',
    details: 'Allows creating multi-line comment environments (\\begin{comment} ... \\end{comment}) completely omitted during typesetting.',
  },
  {
    name: 'lipsum', category: 'Utility',
    description: 'Generates placeholder ("Lorem ipsum") text for layout testing.',
    details: 'Generates dummy Latin paragraphs via \\lipsum[1-3] to test page layout, spacing, and typographic balance.',
  },
  {
    name: 'etoolbox', category: 'Utility',
    description: 'Programming utilities for writing more robust custom macros/packages.',
    details: 'Provides programming hooks, boolean flags (\\newbool, \\booltrue), list processing, and macro patching tools for package authors.',
  },
];
