import { LatexASTNode } from '../types';
import { extractArg } from './environmentParser';

export interface ParsedFigureResult {
  node: LatexASTNode;
  caption?: string;
  label?: string;
  subfigures: Array<{
    subLetter: string;
    figNumber: number;
    content: string;
    caption?: string;
    width?: string;
    label?: string;
  }>;
}

/**
 * Parses LaTeX floating figure environments and nested subfigures.
 */
export const parseFigureBlock = (
  figBody: string,
  figureNumber: number,
  pageNumber: number,
  lineNumber: number
): ParsedFigureResult => {
  const subfigures: Array<{
    subLetter: string;
    figNumber: number;
    content: string;
    caption?: string;
    width?: string;
    label?: string;
  }> = [];

  // Parse nested subfigures: \begin{subfigure}[pos]{width}...\end{subfigure}
  const subfigRegex = /\\begin\{subfigure\}(?:\[[^\]]*\])?\{([^}]+)\}([\s\S]*?)\\end\{subfigure\}/g;
  let subMatch;
  let subIdx = 0;

  while ((subMatch = subfigRegex.exec(figBody)) !== null) {
    const subWidth = subMatch[1].trim();
    const subContent = subMatch[2].trim();
    const subLetter = String.fromCharCode(97 + subIdx); // 'a', 'b', 'c'
    subIdx++;

    const subCap = extractArg(subContent, 'caption');
    const subImg = extractArg(subContent, 'includegraphics');
    const subLblMatch = subContent.match(/\\label\{([^}]+)\}/);
    const subLbl = subLblMatch ? subLblMatch[1].trim() : undefined;

    subfigures.push({
      subLetter,
      figNumber: figureNumber,
      content: subImg || subContent.replace(/\\caption\{[^}]+\}/g, '').replace(/\\label\{[^}]+\}/g, '').trim(),
      caption: subCap,
      width: subWidth,
      label: subLbl,
    });
  }

  // Parent caption & label (outside of subfigures)
  const bodyWithoutSubfigs = figBody.replace(/\\begin\{subfigure\}[\s\S]*?\\end\{subfigure\}/g, '');
  const caption = extractArg(bodyWithoutSubfigs, 'caption') || extractArg(figBody, 'caption');
  const imgPath = extractArg(bodyWithoutSubfigs, 'includegraphics');
  const labelMatch = bodyWithoutSubfigs.match(/\\label\{([^}]+)\}/) || figBody.match(/\\label\{([^}]+)\}/);
  const label = labelMatch ? labelMatch[1].trim() : undefined;

  const node: LatexASTNode = {
    type: 'figure',
    content: imgPath,
    caption,
    label,
    figNumber: figureNumber,
    subfigures: subfigures.length > 0 ? subfigures : undefined,
    page: pageNumber,
    lineNumber,
  };

  return { node, caption, label, subfigures };
};

export interface ParsedWrapFigureResult {
  node: LatexASTNode;
  caption?: string;
  label?: string;
}

/**
 * Parses LaTeX wrapfigure environments.
 */
export const parseWrapFigureBlock = (
  rawHeaderLine: string,
  wrapBody: string,
  figureNumber: number,
  pageNumber: number,
  lineNumber: number
): ParsedWrapFigureResult => {
  const wrapHeaderMatch = rawHeaderLine.match(/\\begin\{wrapfigure\}(?:\[[^\]]*\])?\{([^}]+)\}\{([^}]+)\}/);
  const floatPos = wrapHeaderMatch ? wrapHeaderMatch[1].trim() : 'r';
  const wrapWidth = wrapHeaderMatch ? wrapHeaderMatch[2].trim() : '0.45\\textwidth';

  const caption = extractArg(wrapBody, 'caption');
  const imgPath = extractArg(wrapBody, 'includegraphics');
  const labelMatch = wrapBody.match(/\\label\{([^}]+)\}/);
  const label = labelMatch ? labelMatch[1].trim() : undefined;

  const node: LatexASTNode = {
    type: 'wrapfigure',
    floatPos,
    width: wrapWidth,
    content: imgPath || wrapBody.replace(/\\caption\{[^}]+\}/g, '').replace(/\\label\{[^}]+\}/g, '').trim(),
    caption,
    label,
    figNumber: figureNumber,
    page: pageNumber,
    lineNumber,
  };

  return { node, caption, label };
};
