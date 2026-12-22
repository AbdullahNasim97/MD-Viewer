import type { LatexPackage } from './types';

export const CONTENT_PACKAGES: LatexPackage[] = [
  {
    name: 'amsmath', category: 'Math',
    description: 'Extended math environments (align, gather, cases) and improved math typesetting from AMS.',
    details: 'Provides advanced multi-line equation alignment (align, gather, multline, flalign, split), boxed formulas, equation tagging, and cases constructs.',
  },
  {
    name: 'amssymb', category: 'Math',
    description: 'Extra math symbols (blackboard bold, extra Greek/operators) to pair with amsmath.',
    details: 'Adds extensive collections of mathematical symbols including \\mathbb, \\mathfrak, specialized arrows, relational symbols, and AMS fonts.',
  },
  {
    name: 'amsthm', category: 'Math',
    description: 'Theorem, lemma, and proof environment definitions with consistent numbering/styling.',
    details: 'Enables \\newtheorem definitions with plain, definition, and remark styles, plus standard \\begin{proof} blocks with automatic Q.E.D. symbol placement.',
  },
  {
    name: 'mathtools', category: 'Math',
    description: 'Extends amsmath with additional alignment and spacing tools for equations.',
    details: 'Adds bug fixes for amsmath, extensible arrows, prescript support, multi-line subscripts, and fine-tuned delimiter pairing like \\DeclarePairedDelimiter.',
  },
  {
    name: 'siunitx', category: 'Math',
    description: 'Consistent typesetting of numbers and SI units (e.g., \\SI{9.8}{m/s^2}).',
    details: 'Provides macros like \\num{}, \\unit{}, and \\qty{}{} ensuring international standard spacing between values and metric/scientific units.',
  },
  {
    name: 'graphicx', category: 'Graphics',
    description: 'Insert and manipulate external images (scale, rotate, crop) in the document.',
    details: 'The standard tool for including external images via \\includegraphics[width=\\linewidth]{filename} with scaling, rotation, and cropping attributes.',
  },
  {
    name: 'tikz', category: 'Graphics', ctanName: 'pgf',
    description: 'Programmatic vector graphics and diagrams drawn directly in LaTeX.',
    details: 'High-level declarative drawing engine for creating flowcharts, architectural diagrams, geometric plots, and graphs with \\begin{tikzpicture}.',
  },
  {
    name: 'pgfplots', category: 'Graphics',
    description: 'Plotting library built on TikZ for function/data graphs.',
    details: 'Draws 2D and 3D scientific data plots, axis labels, legends, and line charts with \\begin{axis} environments.',
  },
  {
    name: 'subcaption', category: 'Graphics',
    description: 'Side-by-side sub-figures with individual sub-captions under one main figure.',
    details: 'Defines the \\begin{subfigure} environment to arrange multiple sub-graphics side-by-side with localized labels like (a), (b).',
  },
  {
    name: 'booktabs', category: 'Tables',
    description: 'Professional-looking table rules (replaces default double/vertical lines with clean horizontal rules).',
    details: 'Implements publication-standard table rules: \\toprule, \\midrule, and \\bottomrule with adjusted vertical padding and no vertical borders.',
  },
  {
    name: 'array', category: 'Tables',
    description: 'Extended column formatting options for tables (fixed-width, custom alignment).',
    details: 'Extends column definitions for tabular environments with prefix/suffix formatting commands (>{} and <{}) and fixed-width alignment (m{}, b{}).',
  },
  {
    name: 'multirow', category: 'Tables',
    description: 'Allows table cells to span multiple rows.',
    details: 'Provides \\multirow{nrows}{width}{text} command for multi-row cell grouping in tabular columns.',
  },
  {
    name: 'longtable', category: 'Tables',
    description: 'Tables that automatically split across multiple pages.',
    details: 'Multi-page table environment repeating headers (\\endhead) and footers (\\endfoot) seamlessly across page boundaries.',
  },
  {
    name: 'tabularx', category: 'Tables',
    description: 'Tables with auto-adjusting column widths to fit a specified total width.',
    details: 'Introduces the X column specifier that automatically expands to fill the specified width parameter (e.g. \\begin{tabularx}{\\textwidth}{l X r}).',
  },
];
