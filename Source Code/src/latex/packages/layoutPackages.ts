import type { LatexPackage } from './types';

export const LAYOUT_PACKAGES: LatexPackage[] = [
  {
    name: 'geometry', category: 'Page Layout', defaultOptions: 'margin=1in',
    description: 'Simple control over page size and margins.',
    details: 'Declarative page geometry configuration for margins, paper sizes (a4paper, letterpaper), headers, footers, and orientation.',
  },
  {
    name: 'fancyhdr', category: 'Page Layout',
    description: 'Customizable running headers and footers.',
    details: 'Customizes running headers and footers with left, center, right alignments (\\lhead, \\rhead, \\cfoot, \\pagestyle{fancy}).',
  },
  {
    name: 'titlesec', category: 'Page Layout',
    description: 'Customize the appearance (font, spacing, rules) of section/chapter headings.',
    details: 'Allows granular redesign of section headings, title fonts, numbering styles, spacing, and underline rules without modifying class files.',
  },
  {
    name: 'tocloft', category: 'Page Layout',
    description: 'Customize the formatting of the table of contents, list of figures, and list of tables.',
    details: 'Offers full typographic control over dot leaders, section titles, and page number alignments in \\tableofcontents and lists of figures/tables.',
  },
  {
    name: 'multicol', category: 'Page Layout',
    description: 'Multi-column text layout within a page.',
    details: 'Formats arbitrary document sections into N columns via \\begin{multicols}{N} with balanced bottom column breaks.',
  },
  {
    name: 'fontenc', category: 'Fonts & Typography', defaultOptions: 'T1',
    description: 'Sets the font encoding (e.g., T1) for proper hyphenation and accented characters.',
    details: 'Ensures accented characters and glyphs are rendered from 8-bit font sets rather than pasted accents, fixing copy-pasting and hyphenation.',
  },
  {
    name: 'inputenc', category: 'Fonts & Typography', defaultOptions: 'utf8',
    description: "Declares the source file's character encoding (usually unnecessary with modern UTF-8 engines, but common for compatibility).",
    details: 'Tells LaTeX the byte encoding of the source document (e.g. utf8), ensuring foreign characters are parsed accurately.',
  },
  {
    name: 'microtype', category: 'Fonts & Typography',
    description: 'Subtle font expansion/protrusion for tighter, more polished text justification.',
    details: 'Applies optical margin protrusion and font expansion to reduce overfull hboxes and improve paragraph justification texture.',
  },
  {
    name: 'csquotes', category: 'Fonts & Typography',
    description: 'Context- and language-sensitive quotation marks.',
    details: 'Provides \\enquote{} macros that automatically pick the correct typographical quotes depending on current language and nesting level.',
  },
  {
    name: 'lmodern', category: 'Fonts & Typography', ctanName: 'lm',
    description: 'Higher-quality scalable version of the default Computer Modern fonts.',
    details: 'Latin Modern vector outline fonts providing razor-sharp Computer Modern glyphs at all arbitrary point sizes.',
  },
  {
    name: 'babel', category: 'Language & Internationalization', defaultOptions: 'english',
    description: 'Language-specific hyphenation, typographic conventions, and localized strings (e.g., "Chapter" → "Chapitre").',
    details: 'Sets language-specific rules, date conventions, hyphenation patterns, and document caption translations.',
  },
  {
    name: 'polyglossia', category: 'Language & Internationalization', defaultOptions: 'english',
    description: 'Modern alternative to babel for XeLaTeX/LuaLaTeX with better Unicode/multilingual support.',
    details: 'Unicode-aware multilingual package tailored for XeLaTeX and LuaLaTeX with RTL and font-switching support.',
  },
];
