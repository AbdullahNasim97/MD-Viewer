import {
  LatexASTNode,
  ParsedLatexDocument,
  SymbolTableEntry,
  CitationEntry,
  CompilerDiagnostic,
  TOCItem,
  FloatIndexItem,
} from './types';
import { macroEngine } from './macroEngine';
import { latexHeadingId } from '../utils/markdownStructure';
import { replaceCommand } from './inline/braces';
import { extractFrontMatter } from './parsers/frontMatterParser';
import { SILENT_COMMANDS, IGNORED_COMMANDS } from './inline/symbols';
import { extractArg, extractBlock, extractBalancedBlock } from './parsers/environmentParser';
import { parseListBlock } from './parsers/listParser';
import { parseTableBlock } from './parsers/tableParser';
import { parseFigureBlock, parseWrapFigureBlock } from './parsers/figureParser';
import { parseTheoremBlock, parseProofBlock, parseAlgorithmBlock } from './parsers/academicParser';
import { scanBibtexEntries, processThebibliographyLine } from './parsers/bibtexParser';

type TextAlign = NonNullable<LatexASTNode['align']>;
const ALIGN_ENVIRONMENTS: Record<string, TextAlign> = { center: 'center', flushleft: 'left', flushright: 'right' };

/**
 * Removes \begin{env}/\end{env} markers from a line the block parser did not
 * recognise, tracking alignment environments on `stack`. Returns the remaining
 * text and the alignment in effect for it.
 */
function stripEnvironmentMarkers(line: string, stack: TextAlign[]): { text: string; align?: TextAlign } {
  let text = line.replace(/\\begin\{([a-zA-Z*]+)\}(?:\[[^\]]*\])?/g, (_m, env: string) => {
    if (env in ALIGN_ENVIRONMENTS) stack.push(ALIGN_ENVIRONMENTS[env]);
    return ' ';
  });
  const align = stack[stack.length - 1];
  text = text.replace(/\\end\{([a-zA-Z*]+)\}/g, (_m, env: string) => {
    if (env in ALIGN_ENVIRONMENTS) stack.pop();
    return ' ';
  });
  return { text: text.trim(), align };
}

const SILENT_COMMAND_RE = new RegExp(
  `\\\\(?:${[...Object.keys(SILENT_COMMANDS), ...IGNORED_COMMANDS].join('|')})(?![a-zA-Z])\\*?(?:\\[[^\\]]*\\])*(?:\\{[^{}]*\\})*`,
  'g'
);

/** False for lines that only contain layout/metadata commands like \vspace{4pt} or \pagestyle{empty}. */
function hasVisibleContent(text: string): boolean {
  return text.replace(SILENT_COMMAND_RE, '').replace(/\\\\(\[[^\]]*\])?/g, '').replace(/[\s{}]/g, '') !== '';
}

export class LatexParser {
  /**
   * Main compilation entry point: compiles raw LaTeX source into a structured AST
   * with complete cross-references, symbol tables, and diagnostic reporting.
   */
  public parse(rawContent: string): ParsedLatexDocument {
    try {
      // 1. Preprocess macros, comments, counters, and document geometry
      const { processedText: expandedText, geometry } = macroEngine.preprocess(rawContent);
      // Title/author/affiliation/keyword commands are extracted and blanked (line breaks kept)
      const { text: processedText, frontMatter } = extractFrontMatter(expandedText);
      const lines = processedText.split('\n');

      const nodes: LatexASTNode[] = [];
      const references: CitationEntry[] = [];
      const symbolTable = new Map<string, SymbolTableEntry>();
      const tocItems: TOCItem[] = [];
      const figuresList: FloatIndexItem[] = [];
      const tablesList: FloatIndexItem[] = [];
      const footnotes: Array<{ number: number; text: string; page?: number; lineNumber?: number }> = [];
      const marginNotes: Array<{ text: string; lineNumber?: number }> = [];
      const indexEntries: string[] = [];
      const acronyms = new Map<string, { short: string; long: string; used: boolean }>();
      const diagnostics: CompilerDiagnostic[] = [];

      const { title, authors, affiliations, date, keywords } = frontMatter;
      let abstract = frontMatter.abstract || extractBlock(processedText, 'abstract');

      const isBeamer = /\\documentclass(\[[^\]]*\])?\{beamer\}/i.test(processedText);

      // Register acronyms: \newacronym{id}{short}{long}
      const acronymRegex = /\\newacronym\{([^}]+)\}\{([^}]+)\}\{([^}]+)\}/g;
      let acrMatch;
      while ((acrMatch = acronymRegex.exec(processedText)) !== null) {
        acronyms.set(acrMatch[1].trim(), {
          short: acrMatch[2].trim(),
          long: acrMatch[3].trim(),
          used: false,
        });
      }

      // Track counters & document flow
      let sectionCounter = 0;
      let subsectionCounter = 0;
      let subsubsectionCounter = 0;
      let equationCounter = 0;
      let figureCounter = 0;
      let tableCounter = 0;
      let footnoteCounter = 0;
      let theoremCounter = 0;
      let algorithmCounter = 0;
      let listingCounter = 0;
      let pageCounter = 1;
      let inAppendix = false;

      // Scan BibTeX entries
      scanBibtexEntries(processedText, references, symbolTable);

      const hasMaketitle = /\\maketitle(?![a-zA-Z])/.test(processedText);
      let lastWasHeading = false;
      let hasPendingParagraphBreak = false;
      let inBibliography = false;
      let inDocument = false;
      const alignStack: TextAlign[] = [];

      /**
       * Absorbs and strips all \label{} and \index{} in text so they never display as visible text.
       */
      const absorbMetadata = (text: string, currentLine: number): string => {
        text = replaceCommand(text, 'index', (term) => {
          const cleanTerm = term.trim();
          if (cleanTerm && !indexEntries.includes(cleanTerm)) {
            indexEntries.push(cleanTerm);
          }
          return '';
        });

        // Footnotes are numbered document-wide here; the inline renderer only
        // draws the \footnotemark[n] left in their place
        text = replaceCommand(text, 'footnote', (fnText) => {
          footnoteCounter++;
          footnotes.push({
            number: footnoteCounter,
            text: fnText.trim(),
            page: pageCounter,
            lineNumber: currentLine,
          });
          return `\\footnotemark[${footnoteCounter}]`;
        });

        return text;
      };

      // ================= PASS 1: PARSE NODES & REGISTER SYMBOLS =================
      for (let i = 0; i < lines.length; i++) {
        let rawLine = lines[i].trim();
        const currentLineNum = i + 1;

        if (!rawLine) {
          hasPendingParagraphBreak = true;
          continue;
        }

        // Check for document boundaries
        if (rawLine.includes('\\begin{document}')) {
          inDocument = true;
          continue;
        }
        if (rawLine.includes('\\end{document}')) {
          break;
        }

        // Bibliography environment
        if (rawLine.includes('\\begin{thebibliography}')) {
          inBibliography = true;
          continue;
        }
        if (rawLine.includes('\\end{thebibliography}')) {
          inBibliography = false;
          continue;
        }
        if (inBibliography) {
          processThebibliographyLine(rawLine, currentLineNum, references, symbolTable);
          continue;
        }

        // Preamble skipping
        if (!inDocument && !rawLine.startsWith('\\section') && !rawLine.startsWith('\\begin{frame}')) {
          continue;
        }

        // Absorb \index{} and record \footnote{}
        rawLine = absorbMetadata(rawLine, currentLineNum);
        if (!rawLine.trim()) continue;

        // Standalone \label{...} lines: associate with previous node
        const standaloneLabelMatch = rawLine.match(/^\\label\{([^}]+)\}$/);
        if (standaloneLabelMatch) {
          const lbl = standaloneLabelMatch[1].trim();
          if (nodes.length > 0) {
            const prev = nodes[nodes.length - 1];
            if (!prev.label) prev.label = lbl;
            if (!symbolTable.has(lbl)) {
              let num: string | number = 1;
              if (prev.type === 'section' || prev.type === 'subsection' || prev.type === 'subsubsection') {
                num = prev.numberPrefix?.trim() || 1;
              } else if (prev.type === 'figure') num = prev.figNumber || 1;
              else if (prev.type === 'table') num = prev.tableNumber || 1;
              else if (prev.type === 'math') num = prev.eqNumber || 1;
              else if (prev.type === 'theorem') num = prev.theoremNumber || 1;

              symbolTable.set(lbl, {
                key: lbl,
                type: prev.type === 'figure' || prev.type === 'table' ? prev.type : prev.type === 'math' ? 'equation' : 'section',
                number: num,
                title: prev.title || prev.caption,
                page: pageCounter,
                lineNumber: currentLineNum,
              });
            }
          }
          continue;
        }

        // 1. Structural Lists of Content
        if (rawLine.includes('\\tableofcontents')) {
          nodes.push({ type: 'toc', lineNumber: currentLineNum, page: pageCounter });
          continue;
        }
        if (rawLine.includes('\\listoffigures')) {
          nodes.push({ type: 'lof', lineNumber: currentLineNum, page: pageCounter });
          continue;
        }
        if (rawLine.includes('\\listoftables')) {
          nodes.push({ type: 'lot', lineNumber: currentLineNum, page: pageCounter });
          continue;
        }
        if (rawLine.includes('\\printindex')) {
          nodes.push({ type: 'index', lineNumber: currentLineNum, page: pageCounter });
          continue;
        }
        if (rawLine.includes('\\printglossary')) {
          nodes.push({ type: 'glossary', lineNumber: currentLineNum, page: pageCounter });
          continue;
        }

        // 2. Beamer Presentation Frames
        if (rawLine.includes('\\begin{frame}')) {
          const { body, endLineIdx } = extractBalancedBlock(lines, i, 'frame');
          i = endLineIdx;
          const titleMatch = rawLine.match(/\\begin\{frame\}(?:\{([^}]+)\})?(?:\{([^}]+)\})?/);
          nodes.push({
            type: 'frame',
            frameTitle: titleMatch?.[1] || '',
            frameSubtitle: titleMatch?.[2] || '',
            content: body,
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 3. Document Flow: \appendix, \newpage, \clearpage, \pagebreak
        if (rawLine === '\\appendix' || rawLine.startsWith('\\appendix ')) {
          inAppendix = true;
          sectionCounter = 0;
          subsectionCounter = 0;
          subsubsectionCounter = 0;
          continue;
        }

        if (rawLine === '\\newpage' || rawLine === '\\clearpage' || rawLine === '\\pagebreak') {
          pageCounter++;
          nodes.push({
            type: 'pagebreak',
            pageNumber: pageCounter,
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 4. Abstract Environment
        if (rawLine.includes('\\begin{abstract}')) {
          const { body, endLineIdx } = extractBalancedBlock(lines, i, 'abstract');
          i = endLineIdx;
          abstract = body;
          nodes.push({
            type: 'abstract',
            content: body,
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 5. Section Headings: \section, \subsection, \subsubsection
        const secMatch = rawLine.match(/\\(section|subsection|subsubsection)(\*?)\{([^}]+)\}/);
        if (secMatch) {
          const secType = secMatch[1] as 'section' | 'subsection' | 'subsubsection';
          const isStarred = secMatch[2] === '*';
          const secTitle = secMatch[3].trim();
          const slug = latexHeadingId(secTitle, `sec-${nodes.length}`);

          const labelMatch = rawLine.match(/\\label\{([^}]+)\}/) ||
            (i + 1 < lines.length && lines[i + 1].trim().startsWith('\\label') ? lines[i + 1].match(/\\label\{([^}]+)\}/) : null);
          const label = labelMatch ? labelMatch[1].trim() : undefined;

          let numPrefix = '';
          let bareNumber: string | number = '';

          if (!isStarred) {
            if (inAppendix) {
              if (secType === 'section') {
                sectionCounter++;
                subsectionCounter = 0;
                subsubsectionCounter = 0;
                const appLetter = String.fromCharCode(64 + sectionCounter);
                numPrefix = `Appendix ${appLetter}:  `;
                bareNumber = appLetter;
              } else if (secType === 'subsection') {
                subsectionCounter++;
                subsubsectionCounter = 0;
                const appLetter = String.fromCharCode(64 + Math.max(1, sectionCounter));
                numPrefix = `${appLetter}.${subsectionCounter}  `;
                bareNumber = `${appLetter}.${subsectionCounter}`;
              } else if (secType === 'subsubsection') {
                subsubsectionCounter++;
                const appLetter = String.fromCharCode(64 + Math.max(1, sectionCounter));
                numPrefix = `${appLetter}.${subsectionCounter}.${subsubsectionCounter}  `;
                bareNumber = `${appLetter}.${subsectionCounter}.${subsubsectionCounter}`;
              }
            } else {
              if (secType === 'section') {
                sectionCounter++;
                subsectionCounter = 0;
                subsubsectionCounter = 0;
                numPrefix = `${sectionCounter}  `;
                bareNumber = sectionCounter;
              } else if (secType === 'subsection') {
                subsectionCounter++;
                subsubsectionCounter = 0;
                numPrefix = `${sectionCounter}.${subsectionCounter}  `;
                bareNumber = `${sectionCounter}.${subsectionCounter}`;
              } else if (secType === 'subsubsection') {
                subsubsectionCounter++;
                numPrefix = `${sectionCounter}.${subsectionCounter}.${subsubsectionCounter}  `;
                bareNumber = `${sectionCounter}.${subsectionCounter}.${subsubsectionCounter}`;
              }
            }
          }

          tocItems.push({
            id: slug,
            title: secTitle,
            level: secType === 'section' ? 1 : secType === 'subsection' ? 2 : 3,
            numberPrefix: numPrefix.trim(),
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          lastWasHeading = true;

          if (label) {
            symbolTable.set(label, {
              key: label,
              type: 'section',
              number: bareNumber || numPrefix.trim(),
              title: secTitle,
              page: pageCounter,
              lineNumber: currentLineNum,
            });
          }

          nodes.push({
            type: secType,
            title: secTitle,
            numberPrefix: numPrefix,
            label,
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 6. Run-in Headings: \paragraph and \subparagraph
        const runInMatch = rawLine.match(/\\(paragraph|subparagraph)(\*?)\{([^}]+)\}(.*)/);
        if (runInMatch) {
          const pType = runInMatch[1] as 'paragraph' | 'subparagraph';
          const pTitle = runInMatch[3].trim();
          let inlineContent = runInMatch[4].trim();

          if (!inlineContent && i + 1 < lines.length && !lines[i + 1].trim().startsWith('\\')) {
            i++;
            inlineContent = lines[i].trim();
          }

          const labelMatch = rawLine.match(/\\label\{([^}]+)\}/);
          const label = labelMatch ? labelMatch[1].trim() : undefined;

          nodes.push({
            type: pType,
            title: pTitle,
            content: inlineContent,
            label,
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 7. Display Math
        if (
          rawLine.includes('\\begin{equation}') ||
          rawLine.includes('\\begin{align}') ||
          rawLine.includes('\\begin{gather}') ||
          rawLine.startsWith('$$') ||
          rawLine.startsWith('\\[')
        ) {
          equationCounter++;
          let mathBody = rawLine;
          const endTag = rawLine.includes('\\begin{equation}')
            ? '\\end{equation}'
            : rawLine.includes('\\begin{align}')
            ? '\\end{align}'
            : rawLine.includes('\\begin{gather}')
            ? '\\end{gather}'
            : rawLine.startsWith('$$')
            ? '$$'
            : '\\]';

          if (!rawLine.includes(endTag) || rawLine === endTag) {
            while (i + 1 < lines.length) {
              i++;
              mathBody += '\n' + lines[i];
              if (lines[i].includes(endTag)) break;
            }
          }

          const labelMatch = mathBody.match(/\\label\{([^}]+)\}/);
          const label = labelMatch ? labelMatch[1].trim() : undefined;

          if (label) {
            symbolTable.set(label, {
              key: label,
              type: 'equation',
              number: equationCounter,
              page: pageCounter,
              lineNumber: currentLineNum,
            });
          }

          const cleanMath = mathBody
            .replace(/\\begin\{equation\*?\}/g, '')
            .replace(/\\end\{equation\*?\}/g, '')
            .replace(/\\begin\{align\*?\}/g, '\\begin{aligned}')
            .replace(/\\end\{align\*?\}/g, '\\end{aligned}')
            .replace(/\\begin\{gather\*?\}/g, '\\begin{gathered}')
            .replace(/\\end\{gather\*?\}/g, '\\end{gathered}')
            .replace(/^\$\$|\$\$$/g, '')
            .replace(/^\\\[|\\\]$/g, '')
            .replace(/\\label\{[^}]+\}/g, '')
            .trim();

          nodes.push({
            type: 'math',
            content: cleanMath,
            eqNumber: equationCounter,
            label,
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 8. Figures & Subfigures
        if (rawLine.includes('\\begin{figure}')) {
          figureCounter++;
          const { body: figBody, endLineIdx } = extractBalancedBlock(lines, i, 'figure');
          i = endLineIdx;

          const { node: figNode, caption, label, subfigures } = parseFigureBlock(
            figBody,
            figureCounter,
            pageCounter,
            currentLineNum
          );

          if (label) {
            symbolTable.set(label, {
              key: label,
              type: 'figure',
              number: figureCounter,
              title: caption,
              page: pageCounter,
              lineNumber: currentLineNum,
            });
          }

          for (const sub of subfigures) {
            if (sub.label) {
              symbolTable.set(sub.label, {
                key: sub.label,
                type: 'figure',
                number: `${figureCounter}${sub.subLetter}`,
                title: sub.caption,
                page: pageCounter,
                lineNumber: currentLineNum,
              });
            }
          }

          if (caption) {
            figuresList.push({
              id: label || `fig-${figureCounter}`,
              type: 'figure',
              number: figureCounter,
              caption,
              page: pageCounter,
              lineNumber: currentLineNum,
            });
          }

          nodes.push(figNode);
          continue;
        }

        // 9. Wrapfigure
        if (rawLine.includes('\\begin{wrapfigure}')) {
          figureCounter++;
          const { body: wrapBody, endLineIdx } = extractBalancedBlock(lines, i, 'wrapfigure');
          i = endLineIdx;

          const { node: wrapNode, caption, label } = parseWrapFigureBlock(
            rawLine,
            wrapBody,
            figureCounter,
            pageCounter,
            currentLineNum
          );

          if (label) {
            symbolTable.set(label, {
              key: label,
              type: 'figure',
              number: figureCounter,
              title: caption,
              page: pageCounter,
              lineNumber: currentLineNum,
            });
          }

          nodes.push(wrapNode);
          continue;
        }

        // 10. Tables & Longtable
        if (rawLine.includes('\\begin{table}') || rawLine.includes('\\begin{tabular}') || rawLine.includes('\\begin{longtable}')) {
          const envName = rawLine.includes('\\begin{longtable}') ? 'longtable' : rawLine.includes('\\begin{table}') ? 'table' : 'tabular';
          tableCounter++;

          const { body: tableBody, endLineIdx } = extractBalancedBlock(lines, i, envName);
          i = endLineIdx;

          const { node: tableNode, caption, label } = parseTableBlock(
            rawLine,
            tableBody,
            tableCounter,
            pageCounter,
            currentLineNum
          );

          if (label) {
            symbolTable.set(label, {
              key: label,
              type: 'table',
              number: tableCounter,
              title: caption,
              page: pageCounter,
              lineNumber: currentLineNum,
            });
          }

          if (caption) {
            tablesList.push({
              id: label || `tab-${tableCounter}`,
              type: 'table',
              number: tableCounter,
              caption,
              page: pageCounter,
              lineNumber: currentLineNum,
            });
          }

          nodes.push(tableNode);
          continue;
        }

        // 11. Diagrams
        if (rawLine.includes('\\begin{tikzpicture}') || rawLine.includes('\\begin{diagram}')) {
          const envName = rawLine.includes('\\begin{tikzpicture}') ? 'tikzpicture' : 'diagram';
          const { body: diagBody, endLineIdx } = extractBalancedBlock(lines, i, envName);
          i = endLineIdx;

          nodes.push({
            type: 'diagram',
            content: diagBody,
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 12. Minipage
        if (rawLine.includes('\\begin{minipage}')) {
          const miniMatch = rawLine.match(/\\begin\{minipage\}(?:\[[^\]]*\])?\{([^}]+)\}/);
          const miniWidth = miniMatch ? miniMatch[1].trim() : '0.48\\textwidth';

          const { body: miniBody, endLineIdx } = extractBalancedBlock(lines, i, 'minipage');
          i = endLineIdx;

          nodes.push({
            type: 'minipage',
            width: miniWidth,
            content: miniBody,
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 13. Multicols
        if (rawLine.includes('\\begin{multicols}')) {
          const colsMatch = rawLine.match(/\\begin\{multicols\}\{([0-9]+)\}/);
          const colsCount = colsMatch ? parseInt(colsMatch[1], 10) : 2;

          const { body: multiBody, endLineIdx } = extractBalancedBlock(lines, i, 'multicols');
          i = endLineIdx;

          nodes.push({
            type: 'multicols',
            colsCount,
            content: multiBody,
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 14. Verse
        if (rawLine.includes('\\begin{verse}')) {
          const { body: verseBody, endLineIdx } = extractBalancedBlock(lines, i, 'verse');
          i = endLineIdx;

          const verseLines = verseBody.split(/\\\\|\n/).map((l) => l.trim()).filter((l) => l.length > 0);
          nodes.push({
            type: 'verse',
            verseLines,
            content: verseBody,
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 15. Lists: itemize, enumerate, description
        if (rawLine.includes('\\begin{itemize}') || rawLine.includes('\\begin{enumerate}') || rawLine.includes('\\begin{description}')) {
          const listType = rawLine.includes('\\begin{enumerate}')
            ? 'enumerate'
            : rawLine.includes('\\begin{description}')
            ? 'description'
            : 'itemize';

          const { body: listBody, endLineIdx } = extractBalancedBlock(lines, i, listType);
          i = endLineIdx;

          const listNode = parseListBlock(rawLine, listBody, pageCounter, currentLineNum);
          nodes.push(listNode);
          continue;
        }

        // 16. Margin Notes
        const marginMatch = rawLine.match(/\\marginpar\{([^}]+)\}/);
        if (marginMatch) {
          marginNotes.push({
            text: marginMatch[1],
            lineNumber: currentLineNum,
          });
          nodes.push({
            type: 'marginpar',
            content: marginMatch[1],
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 17. Verbatim & Code Listings (lstlisting)
        if (rawLine.includes('\\begin{verbatim}') || rawLine.includes('\\begin{lstlisting}')) {
          const envName = rawLine.includes('\\begin{verbatim}') ? 'verbatim' : 'lstlisting';
          const isLstListing = envName === 'lstlisting';

          let codeLanguage = '';
          let listingCaption = '';
          let listingLabel = '';

          if (isLstListing) {
            const optMatch = rawLine.match(/\\begin\{lstlisting\}\[([^\]]*)\]/);
            if (optMatch) {
              const opts = optMatch[1];
              const langMatch = opts.match(/language=([a-zA-Z0-9+#]+)/i);
              if (langMatch) codeLanguage = langMatch[1];

              const capMatch = opts.match(/caption=\{([^}]+)\}|caption=([^,\]]+)/i);
              if (capMatch) listingCaption = capMatch[1] || capMatch[2];

              const lblMatch = opts.match(/label=\{([^}]+)\}|label=([^,\]]+)/i);
              if (lblMatch) listingLabel = lblMatch[1] || lblMatch[2];
            }
          }

          const { body: codeBody, endLineIdx } = extractBalancedBlock(lines, i, envName);
          i = endLineIdx;

          if (isLstListing && (listingCaption || listingLabel)) {
            listingCounter++;
            if (listingLabel) {
              symbolTable.set(listingLabel, {
                key: listingLabel,
                type: 'figure',
                number: listingCounter,
                title: listingCaption,
                page: pageCounter,
                lineNumber: currentLineNum,
              });
            }
          }

          nodes.push({
            type: 'code',
            content: codeBody,
            codeLanguage,
            listingCaption,
            listingNumber: listingCaption ? listingCounter : undefined,
            label: listingLabel,
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 18. Theorem & Academic Environments (amsthm)
        const thmMatch = rawLine.match(/\\begin\{(theorem|lemma|definition|corollary|proposition|example|remark|note)\}/);
        if (thmMatch) {
          const thmType = thmMatch[1] as any;
          theoremCounter++;

          const { body: thmBody, endLineIdx } = extractBalancedBlock(lines, i, thmType);
          i = endLineIdx;

          const { node: thmNode, label, theoremTitle } = parseTheoremBlock(
            thmType,
            rawLine,
            thmBody,
            theoremCounter,
            pageCounter,
            currentLineNum
          );

          if (label) {
            symbolTable.set(label, {
              key: label,
              type: 'section',
              number: theoremCounter,
              title: theoremTitle || thmType,
              page: pageCounter,
              lineNumber: currentLineNum,
            });
          }

          nodes.push(thmNode);
          continue;
        }

        // 19. Proof
        if (rawLine.includes('\\begin{proof}')) {
          const { body: proofBody, endLineIdx } = extractBalancedBlock(lines, i, 'proof');
          i = endLineIdx;

          nodes.push(parseProofBlock(rawLine, proofBody, pageCounter, currentLineNum));
          continue;
        }

        // 20. Algorithms & Pseudocode
        if (rawLine.includes('\\begin{algorithm}')) {
          algorithmCounter++;
          const { body: algBody, endLineIdx } = extractBalancedBlock(lines, i, 'algorithm');
          i = endLineIdx;

          const { node: algNode, caption, label } = parseAlgorithmBlock(
            algBody,
            algorithmCounter,
            pageCounter,
            currentLineNum
          );

          if (label) {
            symbolTable.set(label, {
              key: label,
              type: 'section',
              number: algorithmCounter,
              title: caption,
              page: pageCounter,
              lineNumber: currentLineNum,
            });
          }

          nodes.push(algNode);
          continue;
        }

        // 21. Block Quotes & Quotations
        if (rawLine.includes('\\begin{quote}') || rawLine.includes('\\begin{quotation}')) {
          const qType = rawLine.includes('\\begin{quotation}') ? 'quotation' : 'quote';
          const { body: quoteBody, endLineIdx } = extractBalancedBlock(lines, i, qType);
          i = endLineIdx;

          nodes.push({
            type: 'quote',
            quoteType: qType,
            content: quoteBody.trim(),
            page: pageCounter,
            lineNumber: currentLineNum,
          });
          continue;
        }

        // 22. \maketitle: also places an abstract given as a command (sn-jnl, apa7)
        if (/^\\maketitle(?![a-zA-Z])/.test(rawLine)) {
          if (frontMatter.abstract && !nodes.some((n) => n.type === 'abstract')) {
            nodes.push({ type: 'abstract', content: frontMatter.abstract, page: pageCounter, lineNumber: currentLineNum });
          }
          continue;
        }

        // 23. Alignment (center, flushleft, flushright) and unknown environments:
        // drop the \begin/\end markers and keep their content as text
        const { text: textLine, align } = stripEnvironmentMarkers(rawLine, alignStack);
        if (!hasVisibleContent(textLine)) continue;

        // 24. Regular Text Paragraph
        const lastEl = nodes.length > 0 ? nodes[nodes.length - 1] : null;
        if (lastEl && lastEl.type === 'text' && lastEl.align === align && !hasPendingParagraphBreak) {
          lastEl.content += ' ' + textLine;
        } else {
          const isFirstAfterHeading = lastWasHeading;
          lastWasHeading = false;
          hasPendingParagraphBreak = false;

          nodes.push({
            type: 'text',
            content: textLine,
            align,
            isFirstAfterHeading,
            page: pageCounter,
            lineNumber: currentLineNum,
          });
        }
      }

      // ================= PASS 2: VALIDATION & DIAGNOSTICS =================
      const allText = nodes.map((n) => n.content || n.title || '').join(' ');
      const refCheckRegex = /\\(?:ref|eqref)\{([^}]+)\}/g;
      let refCheck;
      while ((refCheck = refCheckRegex.exec(allText)) !== null) {
        const key = refCheck[1];
        if (!symbolTable.has(key)) {
          diagnostics.push({
            id: `undefined-ref-${key}`,
            type: 'warning',
            message: `Reference \`\\ref{${key}}\` undefined (no matching \\label{${key}})`,
            line: 1,
          });
        }
      }

      const citeCheckRegex = /\\cite\{([^}]+)\}/g;
      let citeCheck;
      while ((citeCheck = citeCheckRegex.exec(allText)) !== null) {
        const key = citeCheck[1];
        if (!references.some((r) => r.key === key)) {
          diagnostics.push({
            id: `undefined-cite-${key}`,
            type: 'warning',
            message: `Citation \`\\cite{${key}}\` undefined (no matching \\bibitem in bibliography)`,
            line: 1,
          });
        }
      }

      return {
        title,
        authors,
        affiliations,
        date,
        abstract,
        keywords,
        hasMaketitle,
        isBeamer,
        geometry,
        nodes,
        references,
        symbolTable,
        tocItems,
        figuresList,
        tablesList,
        footnotes,
        marginNotes,
        indexEntries: indexEntries.sort(),
        acronyms,
        diagnostics,
      };
    } catch (err: any) {
      console.error('LaTeX compilation error:', err);
      return {
        title: '',
        authors: [],
        affiliations: [],
        date: new Date().toLocaleDateString(),
        abstract: '',
        keywords: [],
        hasMaketitle: true,
        isBeamer: false,
        geometry: { paperSize: 'letter', columns: 1, lineSpacing: 1.0, parIndent: '1.5em', parSkip: '0pt', fontScale: '11pt' },
        nodes: [
          {
            type: 'paragraph',
            content: `The LaTeX compiler encountered an unrecoverable syntax issue: ${err?.message || 'Parsing failure'}. Please inspect recent edits, unclosed environments, or unbalanced braces.`,
            lineNumber: 1,
          },
        ],
        references: [],
        symbolTable: new Map(),
        tocItems: [],
        figuresList: [],
        tablesList: [],
        footnotes: [],
        marginNotes: [],
        indexEntries: [],
        acronyms: new Map(),
        diagnostics: [
          {
            id: 'err-fatal',
            type: 'error',
            line: 1,
            message: `Compiler error: ${err?.message || 'Syntax parse failure'}`,
          },
        ],
      };
    }
  }
}

export const latexParser = new LatexParser();
