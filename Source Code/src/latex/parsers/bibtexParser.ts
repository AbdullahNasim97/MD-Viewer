import { CitationEntry, SymbolTableEntry } from '../types';

/**
 * Scans raw LaTeX/BibTeX source for standard BibTeX entries (@article, @book, etc.)
 * and registers them into references and the symbolTable.
 */
export const scanBibtexEntries = (
  processedText: string,
  references: CitationEntry[],
  symbolTable: Map<string, SymbolTableEntry>
): void => {
  const bibtexRegex = /@([a-zA-Z]+)\s*\{\s*([^,]+),([\s\S]*?)(?=\n@|\n\\end\{document\}|$)/g;
  let bibMatch;

  while ((bibMatch = bibtexRegex.exec(processedText)) !== null) {
    const bibKey = bibMatch[2].trim();
    const fieldsText = bibMatch[3];

    if (!references.some((r) => r.key === bibKey)) {
      const getField = (field: string): string => {
        const m = fieldsText.match(new RegExp(`${field}\\s*=\\s*[{"]([^}"]+)[}"]`, 'i'));
        return m ? m[1].trim() : '';
      };

      const author = getField('author');
      const artTitle = getField('title');
      const journal = getField('journal') || getField('booktitle') || getField('publisher');
      const year = getField('year');

      let formattedBibText = '';
      if (author) formattedBibText += author + ', ';
      if (artTitle) formattedBibText += `"${artTitle}", `;
      if (journal) formattedBibText += `in ${journal}, `;
      if (year) formattedBibText += year;
      if (!formattedBibText) formattedBibText = fieldsText.replace(/[\{\}"]/g, '').trim();

      const refNum = references.length + 1;
      references.push({
        key: bibKey,
        number: refNum,
        text: formattedBibText,
        lineNumber: 1,
      });
      symbolTable.set(bibKey, {
        key: bibKey,
        type: 'section',
        number: refNum,
        page: 1,
        lineNumber: 1,
      });
    }
  }
};

/** \newblock only marks a pause between the parts of an entry */
const cleanText = (text: string) => text.replace(/\\(?:newblock|relax)\b/g, '').trim();

/**
 * Handles lines inside a \begin{thebibliography} block.
 */
export const processThebibliographyLine = (
  rawLine: string,
  currentLineNum: number,
  references: CitationEntry[],
  symbolTable: Map<string, SymbolTableEntry>
): void => {
  const bMatch = rawLine.match(/\\bibitem(?:\[[^\]]*\])?\{([^}]+)\}(.*)/);
  if (bMatch) {
    const refNum = references.length + 1;
    const refKey = bMatch[1].trim();
    const refText = cleanText(bMatch[2]);

    references.push({
      key: refKey,
      number: refNum,
      text: refText,
      lineNumber: currentLineNum,
    });
    symbolTable.set(refKey, {
      key: refKey,
      type: 'section',
      number: refNum,
      page: 1,
      lineNumber: currentLineNum,
    });
  } else if (references.length > 0 && rawLine.length > 0) {
    references[references.length - 1].text += ' ' + cleanText(rawLine);
  }
};
