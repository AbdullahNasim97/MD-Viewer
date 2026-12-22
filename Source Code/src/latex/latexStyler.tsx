import React from 'react';
import { InlineParser } from './inline/InlineParser';
import type { ParsedLatexDocument } from './types';

export { parseDimension } from './inline/dimensions';
export { renderKaTeX } from './inline/math';

/** Renders inline LaTeX (formatting, math, references, citations) as React nodes */
export function formatInlineLatex(text: string, doc: ParsedLatexDocument, onNavigate?: (id: string) => void): React.ReactNode {
  if (!text) return null;
  return <>{new InlineParser(text, { doc, onNavigate }).parse()}</>;
}
