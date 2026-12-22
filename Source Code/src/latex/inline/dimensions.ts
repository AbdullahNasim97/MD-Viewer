const PIXELS: Record<string, number> = { cm: 37.8, mm: 3.78, in: 96, pt: 1.33, bp: 1.33, pc: 16, px: 1 };
const RELATIVE: [RegExp, string][] = [
  [/\\(?:textwidth|linewidth|columnwidth|hsize)$/, '%'],
  [/\\textheight$/, 'vh'],
];

/** CSS length for a LaTeX dimension such as `0.45\textwidth`, `10pt` or `2cm` */
export function parseDimension(dimension: string): string {
  const text = (dimension || '').trim();
  const value = parseFloat(text);
  const relative = RELATIVE.find(([pattern]) => pattern.test(text));
  if (relative) return `${Math.round((Number.isNaN(value) ? 1 : value) * 100)}${relative[1]}`;
  const unit = text.match(/[a-z]+$/)?.[0] ?? '';
  if (Number.isNaN(value)) return 'auto';
  if (unit in PIXELS) return `${value * PIXELS[unit]}px`;
  if (unit === 'em' || unit === 'ex') return `${value}${unit}`;
  return unit ? 'auto' : `${value}px`;
}
