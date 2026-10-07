import {
  DocumentReference,
  ReferenceMaterialInput,
  ReferenceTemplateStyle,
} from '../types';

/**
 * Detect the active publication style or document type from document content.
 */
export function detectDocumentStyle(content: string, fileName?: string): ReferenceTemplateStyle {
  const isTex = (fileName && fileName.endsWith('.tex')) || /\\documentclass|\\begin\{document\}/.test(content);
  if (!isTex) {
    if (/\|\s*Ref\s*\|\s*Author/i.test(content) || /\|\s*#\s*\|\s*Citation/i.test(content)) {
      return 'markdown-table';
    }
    return 'markdown-footnote';
  }

  if (/\\documentclass\[[^\]]*\]\{IEEEtran\}|IEEEtran/i.test(content)) return 'ieee';
  if (/\\documentclass\[[^\]]*\]\{acmart\}|acmart/i.test(content)) return 'acm';
  if (/\\documentclass\[[^\]]*\]\{sn-jnl\}|sn-jnl/i.test(content)) return 'nature';
  if (/\\documentclass\[[^\]]*\]\{apa7\}|apa7/i.test(content)) return 'apa7';
  if (/\\documentclass\[[^\]]*\]\{elsarticle\}|elsarticle/i.test(content)) return 'elsevier';
  if (/\\documentclass\[[^\]]*\]\{revtex4|revtex/i.test(content)) return 'revtex';
  if (/\\documentclass\[[^\]]*\]\{llncs\}|llncs/i.test(content)) return 'lncs';

  return 'standard-latex';
}

/**
 * Parse all existing references already present in the active document.
 */
export function parseDocumentReferences(content: string): DocumentReference[] {
  if (!content) return [];
  const references: DocumentReference[] = [];
  const seenKeys = new Set<string>();

  const isLatex = /\\documentclass|\\begin\{document\}|\\bibitem/.test(content);

  if (isLatex) {
    // 1. Scan LaTeX \bibitem entries
    const bibitemRegex = /\\bibitem(?:\[([^\]]*)\])?\{([^}]+)\}([\s\S]*?)(?=\\bibitem|\\end\{thebibliography\}|$)/g;
    let match: RegExpExecArray | null;
    let idx = 1;

    while ((match = bibitemRegex.exec(content)) !== null) {
      const visualLabel = match[1]?.trim();
      const key = match[2]?.trim();
      const rawBody = match[3]?.replace(/%.*$/gm, '').trim();

      if (key && !seenKeys.has(key)) {
        seenKeys.add(key);

        // Extract title (inside \textit{}, \emph{}, or quotes)
        const titleMatch =
          rawBody.match(/\\textit\{([^}]+)\}/) ||
          rawBody.match(/\\emph\{([^}]+)\}/) ||
          rawBody.match(/``([^'']+)''/) ||
          rawBody.match(/"([^"]+)"/);

        // Extract year (4-digit number between 1900 and 2099)
        const yearMatch = rawBody.match(/\b(19\d\d|20\d\d)\b/);

        // Extract authors (text preceding the title or before the first comma/period)
        let authors = '';
        if (titleMatch && titleMatch.index && titleMatch.index > 0) {
          authors = rawBody.substring(0, titleMatch.index).replace(/[,.\\]+$/, '').trim();
        } else {
          authors = rawBody.split(/[.,]/)[0] || '';
        }

        references.push({
          id: key,
          number: visualLabel && !isNaN(Number(visualLabel)) ? Number(visualLabel) : idx++,
          rawText: rawBody.replace(/\s+/g, ' ').substring(0, 200),
          title: titleMatch ? titleMatch[1] : undefined,
          authors: authors.replace(/\\textbf\{([^}]+)\}/g, '$1').replace(/\\[a-zA-Z]+/g, '').trim() || undefined,
          year: yearMatch ? yearMatch[1] : undefined,
        });
      }
    }

    // 2. Scan BibTeX entries if any
    const bibtexRegex = /@([a-zA-Z]+)\s*\{\s*([^,]+),([\s\S]*?)(?=@|\end\{filecontents\}|$)/g;
    while ((match = bibtexRegex.exec(content)) !== null) {
      const type = match[1]?.toLowerCase();
      const key = match[2]?.trim();
      const fields = match[3];

      if (key && !seenKeys.has(key)) {
        seenKeys.add(key);
        const title = fields.match(/title\s*=\s*[{"]([^}"]+)[}"]/i)?.[1];
        const author = fields.match(/author\s*=\s*[{"]([^}"]+)[}"]/i)?.[1];
        const year = fields.match(/year\s*=\s*[{"]?(\d{4})[}"]?/i)?.[1];
        const journal = fields.match(/(journal|booktitle)\s*=\s*[{"]([^}"]+)[}"]/i)?.[1];

        references.push({
          id: key,
          number: idx++,
          rawText: `${author || ''}, "${title || ''}", ${journal || ''} (${year || ''})`.trim(),
          title,
          authors: author,
          year,
          venue: journal,
        });
      }
    }
  } else {
    // 3. Scan Markdown footnotes [^1]: ... or [^key]: ...
    const footnoteRegex = /^\[\^([^\]]+)\]:\s*(.+)$/gm;
    let match: RegExpExecArray | null;
    let idx = 1;

    while ((match = footnoteRegex.exec(content)) !== null) {
      const key = match[1].trim();
      const text = match[2].trim();

      if (key && !seenKeys.has(key)) {
        seenKeys.add(key);
        const yearMatch = text.match(/\b(19\d\d|20\d\d)\b/);
        const titleMatch = text.match(/\*([^*]+)\*/);

        references.push({
          id: key,
          number: !isNaN(Number(key)) ? Number(key) : idx++,
          rawText: text,
          title: titleMatch ? titleMatch[1] : undefined,
          year: yearMatch ? yearMatch[1] : undefined,
        });
      }
    }

    // 4. Scan Markdown Reference table rows e.g. | [1] | Authors | Title | Year |
    const tableRowRegex = /^\|\s*\[?([0-9a-zA-Z_-]+)\]?\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*(\d{4})?\s*\|/gm;
    while ((match = tableRowRegex.exec(content)) !== null) {
      const key = match[1].trim();
      if (key && !/^(#|Ref|Key|ID)$/i.test(key) && !seenKeys.has(key)) {
        seenKeys.add(key);
        references.push({
          id: key,
          number: !isNaN(Number(key)) ? Number(key) : idx++,
          rawText: `${match[2].trim()} - ${match[3].trim()}`,
          authors: match[2].trim(),
          title: match[3].replace(/[*_]/g, '').trim(),
          year: match[4]?.trim(),
        });
      }
    }
  }

  return references;
}

/**
 * Format the in-text citation marker to insert at the cursor.
 */
export function formatCitationInText(
  key: string,
  style: ReferenceTemplateStyle,
  isLatex: boolean
): string {
  const cleanKey = key.replace(/^[\[\^]+|[\]]+$/g, '').trim();

  if (isLatex) {
    if (style === 'apa7' || style === 'elsevier') {
      return `\\citep{${cleanKey}}`;
    }
    return `\\cite{${cleanKey}}`;
  }

  if (style === 'markdown-table') {
    return `[${cleanKey}]`;
  }

  return `[^${cleanKey}]`;
}

/**
 * Format the full bibliography / reference entry according to the chosen template style.
 */
export function formatBibliographyEntry(
  material: ReferenceMaterialInput,
  isLatex: boolean
): string {
  const { key, title, authors, year, venue, volume, issue, pages, doiUrl, style } = material;
  const cleanKey = key.replace(/^[\[\^]+|[\]]+$/g, '').trim() || 'ref1';
  const cleanTitle = title.trim();
  const cleanAuthors = authors.trim();
  const cleanVenue = venue.trim();
  const cleanYear = year.trim() || new Date().getFullYear().toString();

  if (isLatex) {
    switch (style) {
      case 'ieee':
        return `\\bibitem{${cleanKey}} ${cleanAuthors}, \`\`${cleanTitle},'' \\textit{${cleanVenue}}${
          volume ? `, vol. ${volume}` : ''
        }${issue ? `, no. ${issue}` : ''}${pages ? `, pp. ${pages}` : ''}, ${cleanYear}.${
          doiUrl ? ` doi: ${doiUrl}.` : ''
        }`;

      case 'acm':
        return `\\bibitem{${cleanKey}} ${cleanAuthors}. ${cleanYear}. ${cleanTitle}. In \\textit{${cleanVenue}}${
          pages ? `, ${pages}` : ''
        }.${doiUrl ? ` DOI:${doiUrl}` : ''}`;

      case 'apa7':
        return `\\bibitem{${cleanKey}} ${cleanAuthors} (${cleanYear}). ${cleanTitle}. \\textit{${cleanVenue}}${
          volume ? `, ${volume}` : ''
        }${issue ? `(${issue})` : ''}${pages ? `, ${pages}` : ''}.${
          doiUrl ? ` https://doi.org/${doiUrl.replace(/^https?:\/\/doi\.org\//, '')}` : ''
        }`;

      case 'nature':
        return `\\bibitem{${cleanKey}} ${cleanAuthors} ${cleanTitle}. \\textit{${cleanVenue}} \\textbf{${
          volume || '1'
        }}, ${pages || '1--10'} (${cleanYear}).${doiUrl ? ` (${doiUrl})` : ''}`;

      case 'elsevier':
        return `\\bibitem{${cleanKey}} ${cleanAuthors}, ${cleanYear}. ${cleanTitle}. ${cleanVenue} ${
          volume || ''
        }${pages ? `, ${pages}` : ''}.${doiUrl ? ` ${doiUrl}` : ''}`;

      case 'revtex':
      case 'lncs':
      case 'standard-latex':
      default:
        return `\\bibitem{${cleanKey}} ${cleanAuthors}, \\textit{${cleanTitle}}, ${cleanVenue}${
          volume ? ` \\textbf{${volume}}` : ''
        }${pages ? `, ${pages}` : ''} (${cleanYear}).`;
    }
  }

  // Markdown formatting
  if (style === 'markdown-table') {
    return `| [${cleanKey}] | ${cleanAuthors} | *${cleanTitle}* | ${cleanYear} | ${cleanVenue}${
      doiUrl ? ` [Link](${doiUrl})` : ''
    } |`;
  }

  // Default Markdown footnote
  return `[^${cleanKey}]: ${cleanAuthors} (${cleanYear}). *${cleanTitle}*. ${cleanVenue}${
    volume ? `, vol. ${volume}` : ''
  }${pages ? `, pp. ${pages}` : ''}.${doiUrl ? ` [${doiUrl}](${doiUrl})` : ''}`;
}

/**
 * Injects citation at the cursor position and registers the bibliography entry into the document.
 */
export function injectReferenceIntoDocument(
  content: string,
  citationText: string,
  cursorIndex: number,
  bibEntry: string,
  isLatex: boolean
): { updatedContent: string; newCursorPos: number } {
  // 1. Insert citation marker at cursor position
  const safeCursor = Math.max(0, Math.min(cursorIndex, content.length));
  const beforeCursor = content.substring(0, safeCursor);
  const afterCursor = content.substring(safeCursor);
  const contentWithCitation = beforeCursor + citationText + afterCursor;
  const newCursorPos = safeCursor + citationText.length;

  // 2. Append or inject reference entry into the document bibliography
  if (isLatex) {
    // Check if \end{thebibliography} exists
    const bibEndMatch = /\\end\{thebibliography\}/.exec(contentWithCitation);
    if (bibEndMatch) {
      const idx = bibEndMatch.index;
      const finalContent =
        contentWithCitation.substring(0, idx) +
        bibEntry +
        '\n' +
        contentWithCitation.substring(idx);
      return { updatedContent: finalContent, newCursorPos };
    }

    // Check if \end{document} exists
    const docEndMatch = /\\end\{document\}/.exec(contentWithCitation);
    if (docEndMatch) {
      const idx = docEndMatch.index;
      const bibBlock = `\n\\begin{thebibliography}{99}\n${bibEntry}\n\\end{thebibliography}\n\n`;
      const finalContent =
        contentWithCitation.substring(0, idx) +
        bibBlock +
        contentWithCitation.substring(idx);
      return { updatedContent: finalContent, newCursorPos };
    }

    // Append to bottom
    const finalContent = `${contentWithCitation}\n\n\\begin{thebibliography}{99}\n${bibEntry}\n\\end{thebibliography}\n`;
    return { updatedContent: finalContent, newCursorPos };
  }

  // Markdown injection
  if (/^##?\s*References/im.test(contentWithCitation)) {
    // If References header already exists, append under it
    const refMatch = /^##?\s*References.*$/im.exec(contentWithCitation);
    if (refMatch) {
      const insertAt = refMatch.index + refMatch[0].length;
      const finalContent =
        contentWithCitation.substring(0, insertAt) +
        '\n' +
        bibEntry +
        contentWithCitation.substring(insertAt);
      return { updatedContent: finalContent, newCursorPos };
    }
  }

  // Append new References section at the bottom of the Markdown file
  const separator = contentWithCitation.endsWith('\n\n')
    ? ''
    : contentWithCitation.endsWith('\n')
    ? '\n'
    : '\n\n';
  const finalContent = `${contentWithCitation}${separator}---\n\n## References\n${bibEntry}\n`;
  return { updatedContent: finalContent, newCursorPos };
}
