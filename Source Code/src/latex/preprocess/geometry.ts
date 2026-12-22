import type { DocumentGeometry } from '../types';

const TWO_COLUMNS_RE = /twocolumn|\\documentclass(?:\[[^\]]*\])?\{IEEEtran\}|\\begin\{multicols\}\{2\}/i;

/** Page layout from the document class, its options and the common layout commands */
export function readGeometry(text: string): DocumentGeometry {
  const has = (pattern: RegExp) => pattern.test(text);
  return {
    paperSize: has(/a4paper/i) ? 'a4' : 'letter',
    columns: has(TWO_COLUMNS_RE) ? 2 : 1,
    lineSpacing: has(/\\doublespacing|\\linespread\{2/) ? 2.0 : has(/\\onehalfspacing|\\linespread\{1\.5/) ? 1.5 : 1.0,
    parIndent: text.match(/\\setlength\{\\parindent\}\{([^}]+)\}/)?.[1] ?? '1.5em',
    parSkip: text.match(/\\setlength\{\\parskip\}\{([^}]+)\}/)?.[1] ?? '0.5em',
    fontScale: has(/12pt/) ? '12pt' : has(/11pt/) ? '11pt' : '10pt',
    hasWatermark: has(/draftwatermark|\\watermark\{/i),
    watermarkText: text.match(/\\(?:SetWatermarkText|watermark)\{([^}]+)\}/i)?.[1] ?? 'DRAFT',
  };
}
