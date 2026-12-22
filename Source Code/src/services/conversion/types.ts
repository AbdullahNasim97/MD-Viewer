/**
 * types.ts
 * Type definitions for the Markdown ↔ LaTeX Parity & Conversion Subsystem.
 */

export interface ConversionWarning {
  id: string;
  line?: number;
  feature: string;
  message: string;
  severity: 'warning' | 'info';
  suggestedAction?: string;
  originalSnippet?: string;
}

export interface ConversionStats {
  headings: number;
  tables: number;
  mathBlocks: number;
  citations: number;
  figures: number;
  codeBlocks: number;
  footnotes: number;
  lists: number;
}

export interface ConversionResult {
  targetContent: string;
  sourceFormat: 'markdown' | 'latex';
  targetFormat: 'markdown' | 'latex';
  warnings: ConversionWarning[];
  stats: ConversionStats;
}

export const emptyStats = (): ConversionStats => ({
  headings: 0,
  tables: 0,
  mathBlocks: 0,
  citations: 0,
  figures: 0,
  codeBlocks: 0,
  footnotes: 0,
  lists: 0,
});
