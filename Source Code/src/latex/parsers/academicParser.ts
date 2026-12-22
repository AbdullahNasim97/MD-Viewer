import { LatexASTNode } from '../types';

export const THEOREM_TYPES = ['theorem', 'lemma', 'definition', 'corollary', 'proposition', 'example', 'remark', 'note'] as const;
export type TheoremType = (typeof THEOREM_TYPES)[number];

export interface ParsedTheoremResult {
  node: LatexASTNode;
  label?: string;
  theoremTitle?: string;
}

/**
 * Parses amsthm theorem, lemma, definition, and remark environments.
 */
export const parseTheoremBlock = (
  thmType: TheoremType,
  rawHeaderLine: string,
  thmBody: string,
  theoremNumber: number,
  pageNumber: number,
  lineNumber: number
): ParsedTheoremResult => {
  const optMatch = rawHeaderLine.match(new RegExp(`\\\\begin\\{${thmType}\\*?\\}(?:\\[([^\\]]*)\\])?`));
  const theoremTitle = optMatch?.[1]?.trim();

  const labelMatch = thmBody.match(/\\label\{([^}]+)\}/);
  const label = labelMatch ? labelMatch[1].trim() : undefined;

  const node: LatexASTNode = {
    type: 'theorem',
    theoremType: thmType,
    theoremTitle,
    theoremNumber,
    content: thmBody.replace(/\\label\{[^}]+\}/g, '').trim(),
    label,
    page: pageNumber,
    lineNumber,
  };

  return { node, label, theoremTitle };
};

/**
 * Parses amsthm proof environments with Q.E.D. box.
 */
export const parseProofBlock = (
  rawHeaderLine: string,
  proofBody: string,
  pageNumber: number,
  lineNumber: number
): LatexASTNode => {
  const proofMatch = rawHeaderLine.match(/\\begin\{proof\}(?:\[([^\]]*)\])?/);
  const proofTitle = proofMatch?.[1]?.trim() || 'Proof';

  return {
    type: 'proof',
    proofTitle,
    content: proofBody.trim(),
    page: pageNumber,
    lineNumber,
  };
};
