import type { LatexASTNode, LatexSubfigure } from '../types';
import { extractArg } from './environmentParser';

export interface ParsedFigure {
  node: LatexASTNode;
  caption?: string;
  label?: string;
}

const SUBFIGURE_RE = /\\begin\{subfigure\}(?:\[[^\]]*\])*\{([^}]+)\}([\s\S]*?)\\end\{subfigure\}/g;

const readLabel = (text: string) => text.match(/\\label\{([^}]+)\}/)?.[1].trim();
const withoutCaption = (text: string) => text.replace(/\\(?:caption|label)\{[^}]*\}/g, '').trim();

/** A figure environment with its subfigures */
export function parseFigureBlock(body: string, figNumber: number, page: number, lineNumber: number): ParsedFigure & { subfigures: LatexSubfigure[] } {
  const subfigures = Array.from(body.matchAll(SUBFIGURE_RE), ([, width, content], i): LatexSubfigure => ({
    subLetter: String.fromCharCode(97 + i),
    figNumber,
    content: extractArg(content, 'includegraphics') || withoutCaption(content),
    caption: extractArg(content, 'caption'),
    width: width.trim(),
    label: readLabel(content),
  }));

  const own = body.replace(SUBFIGURE_RE, '');
  const caption = extractArg(own, 'caption');
  const label = readLabel(own);
  const node: LatexASTNode = {
    type: 'figure',
    content: extractArg(own, 'includegraphics'),
    caption,
    label,
    figNumber,
    subfigures: subfigures.length > 0 ? subfigures : undefined,
    page,
    lineNumber,
  };
  return { node, caption, label, subfigures };
}

/** A figure that text flows around */
export function parseWrapFigureBlock(opening: string, body: string, figNumber: number, page: number, lineNumber: number): ParsedFigure {
  const [, position = 'r', width = '0.45\\textwidth'] = opening.match(/\\begin\{wrapfigure\}(?:\[[^\]]*\])?\{([^}]+)\}\{([^}]+)\}/) ?? [];
  const caption = extractArg(body, 'caption');
  const label = readLabel(body);
  const content = extractArg(body, 'includegraphics') || withoutCaption(body);
  return { node: { type: 'wrapfigure', floatPos: position.trim(), width: width.trim(), content, caption, label, figNumber, page, lineNumber }, caption, label };
}
