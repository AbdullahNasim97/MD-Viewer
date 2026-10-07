import type { CSSProperties } from 'react';

/** Commands that expand to a fixed piece of text. */
export const TEXT_SYMBOLS: Record<string, string> = {
  LaTeX: 'LaTeX',
  LaTeXe: 'LaTeX2ε',
  TeX: 'TeX',
  BibTeX: 'BibTeX',
  copyright: '©',
  textcopyright: '©',
  textregistered: '®',
  texttrademark: '™',
  dag: '†',
  ddag: '‡',
  textdagger: '†',
  textdaggerdbl: '‡',
  S: '§',
  P: '¶',
  textbullet: '•',
  textendash: '–',
  textemdash: '—',
  textellipsis: '…',
  ldots: '…',
  dots: '…',
  textbackslash: '\\',
  textasciitilde: '~',
  textasciicircum: '^',
  textless: '<',
  textgreater: '>',
  textbar: '|',
  textquoteleft: '‘',
  textquoteright: '’',
  textquotedblleft: '“',
  textquotedblright: '”',
  textdegree: '°',
  textmu: 'µ',
  euro: '€',
  pounds: '£',
  checkmark: '✓',
  quad: ' ',
  qquad: '  ',
  enspace: ' ',
  thinspace: ' ',
  space: ' ',
  i: 'ı',
  j: 'ȷ',
  ss: 'ß',
  ae: 'æ',
  AE: 'Æ',
  oe: 'œ',
  OE: 'Œ',
  o: 'ø',
  O: 'Ø',
  aa: 'å',
  AA: 'Å',
  l: 'ł',
  L: 'Ł',
};

/** Single-character control symbols such as `\%` or `\,`. */
export const CONTROL_SYMBOLS: Record<string, string> = {
  '%': '%',
  '&': '&',
  '#': '#',
  _: '_',
  $: '$',
  '{': '{',
  '}': '}',
  ',': ' ',
  ';': ' ',
  ':': ' ',
  '!': '',
  ' ': ' ',
  '-': '', // discretionary hyphen
  '@': '',
  '/': '',
};

/** Accent commands mapped to Unicode combining marks. */
export const ACCENTS: Record<string, string> = {
  "'": '́',
  '`': '̀',
  '^': '̂',
  '"': '̈',
  '~': '̃',
  '=': '̄',
  '.': '̇',
  u: '̆',
  v: '̌',
  H: '̋',
  c: '̧',
  k: '̨',
  r: '̊',
  d: '̣',
  b: '̱',
};

/** Size declarations relative to the surrounding text (LaTeX 10pt scale). */
export const SIZE_DECLARATIONS: Record<string, string> = {
  tiny: '0.5em',
  scriptsize: '0.7em',
  footnotesize: '0.8em',
  small: '0.9em',
  normalsize: '1em',
  large: '1.2em',
  Large: '1.44em',
  LARGE: '1.728em',
  huge: '2.074em',
  Huge: '2.488em',
};

/** Font-style declarations: `{\bfseries text}` styles the rest of the group. */
export const STYLE_DECLARATIONS: Record<string, CSSProperties> = {
  bfseries: { fontWeight: 700 },
  bf: { fontWeight: 700 },
  mdseries: { fontWeight: 400 },
  itshape: { fontStyle: 'italic' },
  it: { fontStyle: 'italic' },
  em: { fontStyle: 'italic' },
  slshape: { fontStyle: 'oblique' },
  sl: { fontStyle: 'oblique' },
  upshape: { fontStyle: 'normal' },
  ttfamily: { fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace' },
  tt: { fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace' },
  sffamily: { fontFamily: 'ui-sans-serif, system-ui, sans-serif' },
  sf: { fontFamily: 'ui-sans-serif, system-ui, sans-serif' },
  rmfamily: { fontFamily: 'inherit' },
  rm: { fontFamily: 'inherit' },
  scshape: { fontVariant: 'small-caps' },
  sc: { fontVariant: 'small-caps' },
  normalfont: { fontWeight: 400, fontStyle: 'normal', fontVariant: 'normal' },
};

/** Commands that only affect layout or metadata and produce no inline output. */
export const IGNORED_COMMANDS = new Set([
  'noindent', 'indent', 'par', 'relax', 'centering', 'raggedright', 'raggedleft', 'protect',
  'smallskip', 'medskip', 'bigskip', 'vfill', 'hfill', 'null', 'nobreak', 'allowbreak',
  'clearpage', 'newpage', 'pagebreak', 'nopagebreak', 'maketitle', 'tableofcontents',
  'selectfont', 'sloppy', 'fussy', 'frenchspacing', 'nonfrenchspacing', 'xspace',
  'IEEEpeerreviewmaketitle', 'IEEEoverridecommandlockouts', 'balance', 'appendix',
]);

/** Commands whose arguments are metadata and must never be shown. */
export const SILENT_COMMANDS: Record<string, number> = {
  label: 1,
  index: 1,
  thanks: 1,
  vspace: 1,
  addvspace: 1,
  pagestyle: 1,
  thispagestyle: 1,
  pagenumbering: 1,
  bibliographystyle: 1,
  bibliography: 1,
  addbibresource: 1,
  setlength: 2,
  addtolength: 2,
  setcounter: 2,
  addcontentsline: 3,
  hypersetup: 1,
  graphicspath: 1,
  phantom: 1,
  hphantom: 1,
  vphantom: 1,
  nocite: 1,
};

const UNITS: Record<string, string> = {
  meter: 'm', metre: 'm', second: 's', gram: 'g', kilogram: 'kg', ampere: 'A', kelvin: 'K',
  mole: 'mol', candela: 'cd', hertz: 'Hz', newton: 'N', pascal: 'Pa', joule: 'J', watt: 'W',
  volt: 'V', ohm: 'Ω', coulomb: 'C', farad: 'F', tesla: 'T', liter: 'L', litre: 'L',
  byte: 'B', bit: 'bit', percent: '%', degree: '°', celsius: '°C', degreeCelsius: '°C',
  minute: 'min', hour: 'h', day: 'd', electronvolt: 'eV',
  kilo: 'k', mega: 'M', giga: 'G', tera: 'T', milli: 'm', micro: 'µ', nano: 'n', pico: 'p', centi: 'c',
  per: '/', squared: '²', cubed: '³', cubic: '³', square: '²',
};

/** Renders siunitx unit macros such as `\kilo\meter\per\second` as plain text. */
export function formatUnit(unit: string): string {
  return unit
    .replace(/\\([a-zA-Z]+)/g, (_m, name: string) => UNITS[name] ?? name)
    .replace(/\^\{?2\}?/g, '²')
    .replace(/\^\{?3\}?/g, '³')
    .replace(/\s+/g, '')
    .replace(/\.(?=[A-Za-zµΩ°])/g, '·');
}

export const COLOR_NAMES: Record<string, string> = {
  red: '#dc2626',
  blue: '#2563eb',
  green: '#16a34a',
  gray: '#6b7280',
  grey: '#6b7280',
  orange: '#ea580c',
  purple: '#9333ea',
  violet: '#7c3aed',
  teal: '#0d9488',
  cyan: '#0891b2',
  magenta: '#c026d3',
  brown: '#92400e',
  olive: '#65a30d',
  black: 'currentColor',
  white: '#ffffff',
  yellow: '#ca8a04',
  darkgray: '#4b5563',
  lightgray: '#d1d5db',
};

/** Resolves a xcolor name such as `blue!50` or `red` to a CSS colour. */
export function resolveColor(name: string): string {
  const [base] = name.trim().split('!');
  return COLOR_NAMES[base] ?? base;
}
