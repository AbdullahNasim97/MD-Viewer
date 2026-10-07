export type PackageCategory =
  | 'Math'
  | 'Graphics'
  | 'Tables'
  | 'Bibliography'
  | 'Page Layout'
  | 'Fonts & Typography'
  | 'Code Listings'
  | 'Hyperlinks & Metadata'
  | 'Language & Internationalization'
  | 'Utility';

export interface LatexPackageItem {
  name: string;
  category: PackageCategory;
  description: string;
  details: string;
  defaultOptions?: string;
  ctanUrl: string;
  previewOnly?: boolean;
}

export const PACKAGE_CATEGORIES: PackageCategory[] = [
  'Math',
  'Graphics',
  'Tables',
  'Bibliography',
  'Page Layout',
  'Fonts & Typography',
  'Code Listings',
  'Hyperlinks & Metadata',
  'Language & Internationalization',
  'Utility',
];

export const LATEX_PACKAGE_CATALOG: LatexPackageItem[] = [
  // ================= 1. MATH =================
  {
    name: 'amsmath',
    category: 'Math',
    description: 'Extended math environments (align, gather, cases) and improved math typesetting from AMS.',
    details: 'Provides advanced multi-line equation alignment (align, gather, multline, flalign, split), boxed formulas, equation tagging, and cases constructs.',
    ctanUrl: 'https://ctan.org/pkg/amsmath',
  },
  {
    name: 'amssymb',
    category: 'Math',
    description: 'Extra math symbols (blackboard bold, extra Greek/operators) to pair with amsmath.',
    details: 'Adds extensive collections of mathematical symbols including \\mathbb, \\mathfrak, specialized arrows, relational symbols, and AMS fonts.',
    ctanUrl: 'https://ctan.org/pkg/amssymb',
  },
  {
    name: 'amsthm',
    category: 'Math',
    description: 'Theorem, lemma, and proof environment definitions with consistent numbering/styling.',
    details: 'Enables \\newtheorem definitions with plain, definition, and remark styles, plus standard \\begin{proof} blocks with automatic Q.E.D. symbol placement.',
    ctanUrl: 'https://ctan.org/pkg/amsthm',
  },
  {
    name: 'mathtools',
    category: 'Math',
    description: 'Extends amsmath with additional alignment and spacing tools for equations.',
    details: 'Adds bug fixes for amsmath, extensible arrows, prescript support, multi-line subscripts, and fine-tuned delimiter pairing like \\DeclarePairedDelimiter.',
    ctanUrl: 'https://ctan.org/pkg/mathtools',
  },
  {
    name: 'siunitx',
    category: 'Math',
    description: 'Consistent typesetting of numbers and SI units (e.g., \\SI{9.8}{m/s^2}).',
    details: 'Provides macros like \\num{}, \\unit{}, and \\qty{}{} ensuring international standard spacing between values and metric/scientific units.',
    ctanUrl: 'https://ctan.org/pkg/siunitx',
  },

  // ================= 2. GRAPHICS =================
  {
    name: 'graphicx',
    category: 'Graphics',
    description: 'Insert and manipulate external images (scale, rotate, crop) in the document.',
    details: 'The standard tool for including external images via \\includegraphics[width=\\linewidth]{filename} with scaling, rotation, and cropping attributes.',
    ctanUrl: 'https://ctan.org/pkg/graphicx',
  },
  {
    name: 'tikz',
    category: 'Graphics',
    description: 'Programmatic vector graphics and diagrams drawn directly in LaTeX.',
    details: 'High-level declarative drawing engine for creating flowcharts, architectural diagrams, geometric plots, and graphs with \\begin{tikzpicture}.',
    ctanUrl: 'https://ctan.org/pkg/pgf',
  },
  {
    name: 'pgfplots',
    category: 'Graphics',
    description: 'Plotting library built on TikZ for function/data graphs.',
    details: 'Draws 2D and 3D scientific data plots, axis labels, legends, and line charts with \\begin{axis} environments.',
    ctanUrl: 'https://ctan.org/pkg/pgfplots',
  },
  {
    name: 'subcaption',
    category: 'Graphics',
    description: 'Side-by-side sub-figures with individual sub-captions under one main figure.',
    details: 'Defines the \\begin{subfigure} environment to arrange multiple sub-graphics side-by-side with localized labels like (a), (b).',
    ctanUrl: 'https://ctan.org/pkg/subcaption',
  },

  // ================= 3. TABLES =================
  {
    name: 'booktabs',
    category: 'Tables',
    description: 'Professional-looking table rules (replaces default double/vertical lines with clean horizontal rules).',
    details: 'Implements publication-standard table rules: \\toprule, \\midrule, and \\bottomrule with adjusted vertical padding and no vertical borders.',
    ctanUrl: 'https://ctan.org/pkg/booktabs',
  },
  {
    name: 'array',
    category: 'Tables',
    description: 'Extended column formatting options for tables (fixed-width, custom alignment).',
    details: 'Extends column definitions for tabular environments with prefix/suffix formatting commands (>{} and <{}) and fixed-width alignment (m{}, b{}).',
    ctanUrl: 'https://ctan.org/pkg/array',
  },
  {
    name: 'multirow',
    category: 'Tables',
    description: 'Allows table cells to span multiple rows.',
    details: 'Provides \\multirow{nrows}{width}{text} command for multi-row cell grouping in tabular columns.',
    ctanUrl: 'https://ctan.org/pkg/multirow',
  },
  {
    name: 'longtable',
    category: 'Tables',
    description: 'Tables that automatically split across multiple pages.',
    details: 'Multi-page table environment repeating headers (\\endhead) and footers (\\endfoot) seamlessly across page boundaries.',
    ctanUrl: 'https://ctan.org/pkg/longtable',
  },
  {
    name: 'tabularx',
    category: 'Tables',
    description: 'Tables with auto-adjusting column widths to fit a specified total width.',
    details: 'Introduces the X column specifier that automatically expands to fill the specified width parameter (e.g. \\begin{tabularx}{\\textwidth}{l X r}).',
    ctanUrl: 'https://ctan.org/pkg/tabularx',
  },

  // ================= 4. BIBLIOGRAPHY =================
  {
    name: 'natbib',
    category: 'Bibliography',
    description: 'Flexible author-year or numeric citation styles with customizable formatting.',
    details: 'Provides \\citep{} and \\citet{} commands supporting both author-date and numeric citation modes with flexible parentheses and delimiter customization.',
    ctanUrl: 'https://ctan.org/pkg/natbib',
  },
  {
    name: 'biblatex',
    category: 'Bibliography',
    description: 'Modern, highly customizable bibliography management (typically paired with the biber backend).',
    details: 'Next-generation bibliography framework supporting fine-grained data fields, sorting rules, and UTF-8 citation data.',
    defaultOptions: 'style=numeric,backend=biber',
    ctanUrl: 'https://ctan.org/pkg/biblatex',
  },
  {
    name: 'cite',
    category: 'Bibliography',
    description: 'Compresses and sorts multiple numeric citations (e.g., [1-3] instead of [1,2,3]).',
    details: 'Automatically groups and orders consecutive numeric citations into cleanly condensed ranges like [1-4, 7].',
    ctanUrl: 'https://ctan.org/pkg/cite',
  },

  // ================= 5. PAGE LAYOUT =================
  {
    name: 'geometry',
    category: 'Page Layout',
    description: 'Simple control over page size and margins.',
    details: 'Declarative page geometry configuration for margins, paper sizes (a4paper, letterpaper), headers, footers, and orientation.',
    defaultOptions: 'margin=1in',
    ctanUrl: 'https://ctan.org/pkg/geometry',
  },
  {
    name: 'fancyhdr',
    category: 'Page Layout',
    description: 'Customizable running headers and footers.',
    details: 'Customizes running headers and footers with left, center, right alignments (\\lhead, \\rhead, \\cfoot, \\pagestyle{fancy}).',
    ctanUrl: 'https://ctan.org/pkg/fancyhdr',
  },
  {
    name: 'titlesec',
    category: 'Page Layout',
    description: 'Customize the appearance (font, spacing, rules) of section/chapter headings.',
    details: 'Allows granular redesign of section headings, title fonts, numbering styles, spacing, and underline rules without modifying class files.',
    ctanUrl: 'https://ctan.org/pkg/titlesec',
  },
  {
    name: 'tocloft',
    category: 'Page Layout',
    description: 'Customize the formatting of the table of contents, list of figures, and list of tables.',
    details: 'Offers full typographic control over dot leaders, section titles, and page number alignments in \\tableofcontents and lists of figures/tables.',
    ctanUrl: 'https://ctan.org/pkg/tocloft',
  },
  {
    name: 'multicol',
    category: 'Page Layout',
    description: 'Multi-column text layout within a page.',
    details: 'Formats arbitrary document sections into N columns via \\begin{multicols}{N} with balanced bottom column breaks.',
    ctanUrl: 'https://ctan.org/pkg/multicol',
  },

  // ================= 6. FONTS & TYPOGRAPHY =================
  {
    name: 'fontenc',
    category: 'Fonts & Typography',
    description: 'Sets the font encoding (e.g., T1) for proper hyphenation and accented characters.',
    details: 'Ensures accented characters and glyphs are rendered from 8-bit font sets rather than pasted accents, fixing copy-pasting and hyphenation.',
    defaultOptions: 'T1',
    ctanUrl: 'https://ctan.org/pkg/fontenc',
  },
  {
    name: 'inputenc',
    category: 'Fonts & Typography',
    description: "Declares the source file's character encoding (usually unnecessary with modern UTF-8 engines, but common for compatibility).",
    details: 'Tells LaTeX the byte encoding of the source document (e.g. utf8), ensuring foreign characters are parsed accurately.',
    defaultOptions: 'utf8',
    ctanUrl: 'https://ctan.org/pkg/inputenc',
  },
  {
    name: 'microtype',
    category: 'Fonts & Typography',
    description: 'Subtle font expansion/protrusion for tighter, more polished text justification.',
    details: 'Applies optical margin protrusion and font expansion to reduce overfull hboxes and improve paragraph justification texture.',
    ctanUrl: 'https://ctan.org/pkg/microtype',
  },
  {
    name: 'csquotes',
    category: 'Fonts & Typography',
    description: 'Context- and language-sensitive quotation marks.',
    details: 'Provides \\enquote{} macros that automatically pick the correct typographical quotes depending on current language and nesting level.',
    ctanUrl: 'https://ctan.org/pkg/csquotes',
  },
  {
    name: 'lmodern',
    category: 'Fonts & Typography',
    description: 'Higher-quality scalable version of the default Computer Modern fonts.',
    details: 'Latin Modern vector outline fonts providing razor-sharp Computer Modern glyphs at all arbitrary point sizes.',
    ctanUrl: 'https://ctan.org/pkg/lm',
  },

  // ================= 7. CODE LISTINGS =================
  {
    name: 'listings',
    category: 'Code Listings',
    description: 'Syntax-highlighted, formatted source code blocks with line numbers.',
    details: 'Formats source code with syntax highlighting, language parsers, line numbering, custom keywords, and background frames via \\begin{lstlisting}.',
    ctanUrl: 'https://ctan.org/pkg/listings',
  },
  {
    name: 'minted',
    category: 'Code Listings',
    description: 'Syntax highlighting via Pygments (requires shell-escape at compile time), generally higher-quality highlighting than listings.',
    details: 'Leverages the Python Pygments highlighter for superior token coloring and broad language grammar support.',
    ctanUrl: 'https://ctan.org/pkg/minted',
  },

  // ================= 8. HYPERLINKS & METADATA =================
  {
    name: 'hyperref',
    category: 'Hyperlinks & Metadata',
    description: 'Makes cross-references, citations, TOC entries, and URLs clickable links; also sets PDF metadata (title, author).',
    details: 'Transforms \\ref, \\cite, \\url, and table of contents entries into clickable links while embedding PDF document properties.',
    defaultOptions: 'colorlinks=true,linkcolor=blue,citecolor=blue,urlcolor=blue',
    ctanUrl: 'https://ctan.org/pkg/hyperref',
  },
  {
    name: 'url',
    category: 'Hyperlinks & Metadata',
    description: 'Properly typesets URLs with line-breaking at appropriate points.',
    details: 'Typesets web addresses in monospace font (\\url{...}) and smartly breaks URLs at punctuation points without creating broken links.',
    ctanUrl: 'https://ctan.org/pkg/url',
  },
  {
    name: 'bookmark',
    category: 'Hyperlinks & Metadata',
    description: 'Improves PDF bookmark/outline generation (usually used alongside hyperref).',
    details: "A faster, more dynamic replacement for hyperref's PDF outline engine with custom color, font style, and level controls for bookmarks.",
    ctanUrl: 'https://ctan.org/pkg/bookmark',
  },

  // ================= 9. LANGUAGE & INTERNATIONALIZATION =================
  {
    name: 'babel',
    category: 'Language & Internationalization',
    description: 'Language-specific hyphenation, typographic conventions, and localized strings (e.g., "Chapter" → "Chapitre").',
    details: 'Sets language-specific rules, date conventions, hyphenation patterns, and document caption translations.',
    defaultOptions: 'english',
    ctanUrl: 'https://ctan.org/pkg/babel',
  },
  {
    name: 'polyglossia',
    category: 'Language & Internationalization',
    description: 'Modern alternative to babel for XeLaTeX/LuaLaTeX with better Unicode/multilingual support.',
    details: 'Unicode-aware multilingual package tailored for XeLaTeX and LuaLaTeX with RTL and font-switching support.',
    defaultOptions: 'english',
    ctanUrl: 'https://ctan.org/pkg/polyglossia',
  },

  // ================= 10. UTILITY =================
  {
    name: 'xcolor',
    category: 'Utility',
    description: 'Named and custom (RGB/CMYK/HSB) color support for text, backgrounds, and rules.',
    details: 'Extends LaTeX color capabilities with 68 predefined color names, color mixing (e.g. blue!40!white), and table row shading.',
    defaultOptions: 'dvipsnames',
    ctanUrl: 'https://ctan.org/pkg/xcolor',
  },
  {
    name: 'enumitem',
    category: 'Utility',
    description: 'Fine-grained customization of list spacing, labels, and indentation.',
    details: 'Customizes enumerate, itemize, and description list formats (e.g. \\begin{enumerate}[label=(\\alph*)], topsep, itemsep).',
    ctanUrl: 'https://ctan.org/pkg/enumitem',
  },
  {
    name: 'xspace',
    category: 'Utility',
    description: 'Smart spacing after custom commands so they behave like normal words.',
    details: 'Inspects following punctuation to decide whether to insert a space after a parameterless macro invocation.',
    ctanUrl: 'https://ctan.org/pkg/xspace',
  },
  {
    name: 'comment',
    category: 'Utility',
    description: 'Define large commented-out blocks of source that are excluded from compilation.',
    details: 'Allows creating multi-line comment environments (\\begin{comment} ... \\end{comment}) completely omitted during typesetting.',
    ctanUrl: 'https://ctan.org/pkg/comment',
  },
  {
    name: 'lipsum',
    category: 'Utility',
    description: 'Generates placeholder ("Lorem ipsum") text for layout testing.',
    details: 'Generates dummy Latin paragraphs via \\lipsum[1-3] to test page layout, spacing, and typographic balance.',
    ctanUrl: 'https://ctan.org/pkg/lipsum',
  },
  {
    name: 'etoolbox',
    category: 'Utility',
    description: 'Programming utilities for writing more robust custom macros/packages.',
    details: 'Provides programming hooks, boolean flags (\\newbool, \\booltrue), list processing, and macro patching tools for package authors.',
    ctanUrl: 'https://ctan.org/pkg/etoolbox',
  },
];
