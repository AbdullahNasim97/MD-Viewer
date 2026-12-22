import type { CSSProperties } from 'react';

/** Text size of the LaTeX preview */
const BASE_SIZE = 13;
const times = (scale: number) => `${Math.round(BASE_SIZE * scale * 10) / 10}px`;

/** Sizes on the LaTeX 10pt scale. They are absolute, so one inside another does not multiply. */
export const SIZE_DECLARATIONS: Record<string, string> = {
  tiny: times(0.5),
  scriptsize: times(0.7),
  footnotesize: times(0.8),
  small: times(0.9),
  normalsize: times(1),
  large: times(1.2),
  Large: times(1.44),
  LARGE: times(1.728),
  huge: times(2.074),
  Huge: times(2.488),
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

/** Style that a declaration such as \bfseries or \large gives to the rest of its group */
export function declaredStyle(name: string): CSSProperties | undefined {
  if (Object.hasOwn(STYLE_DECLARATIONS, name)) return STYLE_DECLARATIONS[name];
  return Object.hasOwn(SIZE_DECLARATIONS, name) ? { fontSize: SIZE_DECLARATIONS[name] } : undefined;
}
