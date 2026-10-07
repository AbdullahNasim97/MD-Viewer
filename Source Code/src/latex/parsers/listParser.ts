import { LatexASTNode } from '../types';

export interface ParsedListResult {
  node: LatexASTNode;
}

/**
 * Parses LaTeX list environments (itemize, enumerate, description).
 * Correctly formats enumitem custom label templates, preserves item custom labels,
 * and eliminates hardcoded separator artifacts.
 */
export const parseListBlock = (
  rawHeaderLine: string,
  listBody: string,
  pageNumber: number,
  lineNumber: number
): LatexASTNode => {
  const listType: 'itemize' | 'enumerate' | 'description' = rawHeaderLine.includes('\\begin{enumerate}')
    ? 'enumerate'
    : rawHeaderLine.includes('\\begin{description}')
    ? 'description'
    : 'itemize';

  // Extract label template, e.g. [label=(\alph*)] or [(a)]
  const labelTemplateMatch = rawHeaderLine.match(/\\begin\{(?:itemize|enumerate|description)\}\[(?:label=)?([^\]]+)\]/);
  const labelTemplate = labelTemplateMatch ? labelTemplateMatch[1].trim() : undefined;

  // Parse list items cleanly without stray colons
  const listItemsParsed: Array<{ text: string; customLabel?: string; numberStr?: string }> = [];
  const rawItemParts = listBody.split(/\\item(?:\s*\[([^\]]*)\])?/);

  let itemCounter = 0;
  for (let p = 1; p < rawItemParts.length; p += 2) {
    const customLabel = rawItemParts[p];
    const itemText = (rawItemParts[p + 1] || '').trim();

    let numberStr = '';
    if (customLabel !== undefined && customLabel !== null) {
      numberStr = customLabel;
    } else if (listType === 'enumerate') {
      itemCounter++;
      if (labelTemplate) {
        const alph = String.fromCharCode(96 + itemCounter);
        const alphUpper = String.fromCharCode(64 + itemCounter);
        const roman = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'][itemCounter - 1] || `${itemCounter}`;
        const romanUpper = roman.toUpperCase();

        numberStr = labelTemplate
          .replace(/\\alph\*/g, alph)
          .replace(/\\Alph\*/g, alphUpper)
          .replace(/\\roman\*/g, roman)
          .replace(/\\Roman\*/g, romanUpper)
          .replace(/\\arabic\*/g, `${itemCounter}`)
          .replace(/\(a\)/g, `(${alph})`)
          .replace(/a\)/g, `${alph})`)
          .replace(/1\./g, `${itemCounter}.`);
      } else {
        numberStr = `${itemCounter}.`;
      }
    } else if (listType === 'itemize') {
      numberStr = '•';
    }

    if (itemText || customLabel) {
      listItemsParsed.push({
        text: itemText,
        customLabel: customLabel || undefined,
        numberStr: numberStr || undefined,
      });
    }
  }

  return {
    type: 'list',
    listType,
    isOrdered: listType === 'enumerate',
    labelTemplate,
    listItemsParsed,
    items: listItemsParsed.map((item) => (item.numberStr ? `${item.numberStr} ${item.text}` : item.text)),
    page: pageNumber,
    lineNumber,
  };
};
