import React, { useMemo, useState } from 'react';
import { Columns, FileText } from 'lucide-react';
import { latexParser } from '../latex';
import { formatInlineLatex, renderKaTeX } from '../latex/latexStyler';
import { LatexDiagnosticsBar } from '../latex/LatexDiagnosticsBar';
import { useViewer } from '../context/ViewerContext';
import {
  TableOfContentsRenderer,
  ListOfFiguresRenderer,
  ListOfTablesRenderer,
  IndexRenderer,
  FigureRenderer,
  WrapFigureRenderer,
  TableRenderer,
  TheoremRenderer,
  ProofRenderer,
  AlgorithmRenderer,
  AbstractRenderer,
  VerseRenderer,
  QuoteRenderer,
  MinipageRenderer,
  MulticolsRenderer,
  ListRenderer,
  CodeListingRenderer,
  DiagramRenderer,
  PageFootnotes,
  ReferencesSection,
} from './latex';

interface LatexRendererProps {
  content: string;
  className?: string;
  draftMode?: boolean;
}

export const LatexRenderer: React.FC<LatexRendererProps> = ({
  content,
  className = '',
  draftMode = false,
}) => {
  const { editorTextareaRef } = useViewer();

  // Parse raw content via comprehensive LaTeX compiler
  const doc = useMemo(() => {
    return latexParser.parse(content);
  }, [content]);

  // Layout mode: two-column vs single-column
  const [isTwoColumn, setIsTwoColumn] = useState<boolean>(() => doc.geometry.columns === 2);
  const [paperTheme, setPaperTheme] = useState<'print' | 'dark'>('print');

  const isPrintWhite = paperTheme === 'print';

  // Navigate directly to editor line (Overleaf SyncTeX preview -> source jump)
  const handleJumpToLine = (lineNumber?: number) => {
    if (!lineNumber || lineNumber < 1) return;
    const textarea = editorTextareaRef?.current;
    if (!textarea) return;

    const lines = textarea.value.split('\n');
    let charOffset = 0;
    for (let i = 0; i < Math.min(lineNumber - 1, lines.length); i++) {
      charOffset += lines[i].length + 1;
    }

    textarea.focus();
    textarea.selectionStart = charOffset;
    textarea.selectionEnd = charOffset + (lines[lineNumber - 1]?.length || 0);
    const lineHeight = 24;
    textarea.scrollTop = Math.max(0, (lineNumber - 5) * lineHeight);
  };

  const pageWidth = doc.isBeamer ? '960px' : '816px';

  // Compute total pages
  const totalPages = useMemo(() => {
    let maxP = 1;
    for (const n of doc.nodes) {
      if (n.page && n.page > maxP) maxP = n.page;
    }
    return maxP;
  }, [doc.nodes]);

  return (
    <div
      style={{ width: pageWidth }}
      className={`mx-auto select-text font-serif print:!max-w-none print:!w-full print:!m-0 print:!p-0 ${className}`}
    >
      {/* Top Academic Preview Controls Bar */}
      <div className="no-print print:hidden flex items-center justify-between pb-3 mb-5 border-b border-gray-200 dark:border-[#262c3a] text-xs select-none">
        <div className="flex items-center space-x-2 font-sans font-medium text-gray-700 dark:text-gray-300">
          <FileText className="w-4 h-4 text-gray-800 dark:text-gray-200" />
          <span className="font-semibold text-gray-900 dark:text-white">
            {doc.isBeamer ? 'Beamer Presentation Preview' : 'Academic Camera-Ready Preview'}
          </span>
          <span className="text-[10px] px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border border-gray-300 dark:border-gray-700 rounded-xs font-mono">
            {doc.isBeamer ? 'LaTeX Beamer Engine' : 'IEEE / ACM / arXiv Standard'}
          </span>
        </div>

        <div className="flex items-center space-x-2 font-sans text-xs">
          {/* Paper Canvas Theme Selector */}
          <button
            onClick={() => setPaperTheme((p) => (p === 'print' ? 'dark' : 'print'))}
            className={`px-2 py-1 rounded-xs border text-[11px] font-medium transition-colors ${
              isPrintWhite
                ? 'bg-white text-gray-900 border-gray-300 shadow-xs'
                : 'bg-[#181b22] text-gray-200 border-[#2b3140]'
            }`}
            title="Toggle between Camera-Ready Print White and Dark Room View"
          >
            {isPrintWhite ? '📄 Print Paper (White)' : '🌙 Dark Room View'}
          </button>

          {/* Layout Toggle: Two-Column vs Single-Column */}
          {!doc.isBeamer && (
            <button
              onClick={() => setIsTwoColumn((prev) => !prev)}
              className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-xs border text-[11px] font-medium transition-colors ${
                isTwoColumn
                  ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 border-gray-900 dark:border-gray-100 shadow-xs'
                  : 'bg-white dark:bg-[#181b22] text-gray-700 dark:text-gray-200 border-gray-300 dark:border-[#2b3140] hover:bg-gray-50'
              }`}
              title="Toggle IEEE Two-Column vs Standard Single-Column Layout"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>{isTwoColumn ? 'Two-Column (IEEE)' : 'Single-Column'}</span>
            </button>
          )}
        </div>
      </div>

      {/* ================= SIMULATED PUBLICATION CANVAS ================= */}
      <div
        className={`relative mx-auto shadow-2xl border transition-colors overflow-hidden ${
          isPrintWhite
            ? 'bg-white text-[#111827] border-gray-300'
            : 'bg-[#141720] text-gray-100 border-[#232836]'
        } print:!p-0 print:!shadow-none print:!border-none print:!min-h-0 print:!overflow-visible print:!bg-white print:!text-black print:!max-w-none print:!w-full latex-preview`}
        style={{
          width: pageWidth,
          minWidth: pageWidth,
          maxWidth: pageWidth,
          minHeight: doc.isBeamer ? '540px' : '1056px',
          padding: doc.isBeamer ? '32px' : '56px',
          lineHeight: doc.geometry.lineSpacing === 2.0 ? '2' : doc.geometry.lineSpacing === 1.5 ? '1.75' : '1.5',
          boxSizing: 'border-box',
        }}
      >
        {/* Watermark Layer */}
        {doc.geometry.hasWatermark && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-5 select-none font-sans font-black text-7xl tracking-widest -rotate-45"
          >
            {doc.geometry.watermarkText}
          </div>
        )}

        {/* ================= BEAMER PRESENTATION MODE ================= */}
        {doc.isBeamer ? (
          <div className="space-y-8">
            <header className="text-center pb-6 border-b border-gray-300 dark:border-gray-700">
              <h1 className="text-2xl font-bold uppercase tracking-wider mb-2 font-sans">
                {doc.title || 'PRESENTATION SLIDES'}
              </h1>
              <p className="text-sm italic font-serif text-gray-600 dark:text-gray-400">
                {doc.authors.join(' • ')} {doc.date && `(${doc.date})`}
              </p>
            </header>

            {doc.nodes.filter((n) => n.type === 'frame').map((frame, fIdx) => (
              <div
                key={fIdx}
                className={`p-6 border rounded-sm shadow-xs ${
                  isPrintWhite ? 'bg-gray-50/70 border-gray-300' : 'bg-[#181c26] border-gray-700'
                }`}
              >
                {frame.frameTitle && (
                  <h2 className="text-lg font-bold font-sans text-blue-700 dark:text-blue-400 mb-1">
                    {frame.frameTitle}
                  </h2>
                )}
                {frame.frameSubtitle && (
                  <h3 className="text-xs font-sans text-gray-500 mb-4">{frame.frameSubtitle}</h3>
                )}
                <div className="text-sm leading-relaxed whitespace-pre-wrap font-serif">
                  {formatInlineLatex(frame.content || '', doc)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* ================= CAMERA-READY ARTICLE MODE ================= */
          <div className="relative">
            {/* Document Header */}
            {doc.hasMaketitle && doc.title && (
              <header className="text-center mb-8 pb-4 border-b border-gray-200 dark:border-gray-800">
                <h1 className="text-2xl font-bold uppercase tracking-wide mb-3 font-serif leading-tight">
                  {doc.title}
                </h1>
                <div className="text-sm font-serif space-y-1 text-gray-700 dark:text-gray-300">
                  {doc.authors.map((author, aIdx) => (
                    <div key={aIdx} className="font-medium">
                      {author}
                    </div>
                  ))}
                  {doc.date && <div className="text-xs text-gray-500 italic mt-1">{doc.date}</div>}
                </div>
              </header>
            )}

            {/* Document Flow */}
            <div
              style={{
                columnCount: isTwoColumn ? 2 : 1,
                columnGap: '2.5rem',
                columnRule: isTwoColumn ? '1px solid rgba(150, 150, 150, 0.2)' : 'none',
              }}
              className="text-justify text-[13px] leading-relaxed text-black dark:text-gray-100"
            >
              {doc.nodes.map((el, idx) => {
                const slug = el.label || `node-${idx}`;

                // 1. Lists of Content & Indices
                if (el.type === 'toc') return <TableOfContentsRenderer key={idx} items={doc.tocItems} />;
                if (el.type === 'lof') return <ListOfFiguresRenderer key={idx} figures={doc.figuresList} />;
                if (el.type === 'lot') return <ListOfTablesRenderer key={idx} tables={doc.tablesList} />;
                if (el.type === 'index') return <IndexRenderer key={idx} doc={doc} page={el.page} />;

                // 2. Page Break & Per-Page Footnotes
                if (el.type === 'pagebreak') {
                  const prevPage = el.pageNumber ? el.pageNumber - 1 : 1;
                  return (
                    <React.Fragment key={idx}>
                      <PageFootnotes doc={doc} targetPage={prevPage} />
                      <div
                        data-line={el.lineNumber}
                        onDoubleClick={() => handleJumpToLine(el.lineNumber)}
                        className="pagebreak-divider relative my-8 py-2 flex items-center justify-center select-none no-print group cursor-pointer"
                        title="Page Break (Double-click to jump to code)"
                      >
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-dashed border-gray-300 dark:border-gray-700 group-hover:border-blue-400 transition-colors" />
                        </div>
                        <div className="relative px-3.5 py-0.5 bg-white dark:bg-[#141720] text-[11px] font-mono text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-full shadow-xs flex items-center space-x-1.5 group-hover:border-blue-400 transition-colors">
                          <span>📄 Page {el.pageNumber}</span>
                        </div>
                      </div>
                    </React.Fragment>
                  );
                }

                // 3. Structural Elements
                if (el.type === 'abstract') return <AbstractRenderer key={idx} el={el} doc={doc} />;
                if (el.type === 'verse') return <VerseRenderer key={idx} el={el} doc={doc} />;
                if (el.type === 'quote') return <QuoteRenderer key={idx} el={el} doc={doc} onJumpToLine={handleJumpToLine} />;
                if (el.type === 'minipage') return <MinipageRenderer key={idx} el={el} doc={doc} />;
                if (el.type === 'multicols') return <MulticolsRenderer key={idx} el={el} doc={doc} />;
                if (el.type === 'list') return <ListRenderer key={idx} el={el} doc={doc} onJumpToLine={handleJumpToLine} />;
                if (el.type === 'code') return <CodeListingRenderer key={idx} el={el} isPrintWhite={isPrintWhite} onJumpToLine={handleJumpToLine} />;
                if (el.type === 'diagram') return <DiagramRenderer key={idx} el={el} onJumpToLine={handleJumpToLine} />;

                // 4. Section Headings
                if (el.type === 'section') {
                  return (
                    <h2
                      id={slug}
                      data-line={el.lineNumber}
                      key={idx}
                      onDoubleClick={() => handleJumpToLine(el.lineNumber)}
                      className="text-xl font-bold font-serif text-left text-black dark:text-gray-100 mt-7 mb-2.5 break-after-avoid cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      title="Double-click to jump to code"
                    >
                      {el.numberPrefix}{el.title}
                    </h2>
                  );
                }

                if (el.type === 'subsection') {
                  return (
                    <h3
                      id={slug}
                      data-line={el.lineNumber}
                      key={idx}
                      onDoubleClick={() => handleJumpToLine(el.lineNumber)}
                      className="text-lg font-bold font-serif text-left text-black dark:text-gray-100 mt-5 mb-2 break-after-avoid cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      title="Double-click to jump to code"
                    >
                      {el.numberPrefix}{el.title}
                    </h3>
                  );
                }

                if (el.type === 'subsubsection') {
                  return (
                    <h4
                      id={slug}
                      data-line={el.lineNumber}
                      key={idx}
                      onDoubleClick={() => handleJumpToLine(el.lineNumber)}
                      className="text-base font-bold font-serif text-left text-black dark:text-gray-100 mt-4 mb-1.5 break-after-avoid cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      title="Double-click to jump to code"
                    >
                      {el.numberPrefix}{el.title}
                    </h4>
                  );
                }

                if (el.type === 'paragraph' || el.type === 'subparagraph') {
                  const isSub = el.type === 'subparagraph';
                  return (
                    <p
                      key={idx}
                      data-line={el.lineNumber}
                      onDoubleClick={() => handleJumpToLine(el.lineNumber)}
                      className={`mb-3 leading-relaxed break-inside-avoid cursor-pointer ${isSub ? 'pl-6' : ''}`}
                      title="Double-click to jump to code"
                    >
                      <strong className="font-bold mr-2 text-black dark:text-gray-100">{el.title}</strong>
                      {formatInlineLatex(el.content || '', doc)}
                    </p>
                  );
                }

                // 5. Display Math
                if (el.type === 'math') {
                  return (
                    <div
                      id={slug}
                      data-line={el.lineNumber}
                      key={idx}
                      onDoubleClick={() => handleJumpToLine(el.lineNumber)}
                      className="my-4 py-1 flex items-center justify-between overflow-x-auto break-inside-avoid cursor-pointer [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                      title="Double-click to jump to code"
                    >
                      <div className="flex-1 flex justify-center py-1 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                        {renderKaTeX(el.content || '', true)}
                      </div>
                      {el.eqNumber && (
                        <span className="text-xs font-serif ml-4 shrink-0 font-normal">
                          ({el.eqNumber})
                        </span>
                      )}
                    </div>
                  );
                }

                // 6. Figures & Tables
                if (el.type === 'figure') {
                  return (
                    <FigureRenderer
                      key={idx}
                      el={el}
                      doc={doc}
                      slug={slug}
                      draftMode={draftMode}
                      isPrintWhite={isPrintWhite}
                      onJumpToLine={handleJumpToLine}
                    />
                  );
                }

                if (el.type === 'wrapfigure') {
                  return <WrapFigureRenderer key={idx} el={el} doc={doc} />;
                }

                if (el.type === 'table') {
                  return <TableRenderer key={idx} el={el} doc={doc} slug={slug} onJumpToLine={handleJumpToLine} />;
                }

                // 7. Academic Environments
                if (el.type === 'theorem') {
                  return <TheoremRenderer key={idx} el={el} doc={doc} slug={slug} onJumpToLine={handleJumpToLine} />;
                }
                if (el.type === 'proof') {
                  return <ProofRenderer key={idx} el={el} doc={doc} onJumpToLine={handleJumpToLine} />;
                }
                if (el.type === 'algorithm') {
                  return <AlgorithmRenderer key={idx} el={el} slug={slug} onJumpToLine={handleJumpToLine} />;
                }

                // 8. Margin Notes
                if (el.type === 'marginpar') {
                  return (
                    <aside
                      key={idx}
                      onDoubleClick={() => handleJumpToLine(el.lineNumber)}
                      className="my-2 p-2 border-l-2 border-amber-500 bg-amber-50/60 dark:bg-amber-950/20 text-[11px] italic font-sans text-gray-700 dark:text-gray-300 break-inside-avoid cursor-pointer"
                      title="Double-click to jump to code"
                    >
                      <span className="font-bold not-italic text-amber-700 dark:text-amber-400 mr-1">[Margin Note]:</span>
                      {formatInlineLatex(el.content || '', doc)}
                    </aside>
                  );
                }

                // 9. Standard text paragraph
                return (
                  <p
                    key={idx}
                    onDoubleClick={() => handleJumpToLine(el.lineNumber)}
                    className={`mb-3 leading-relaxed break-inside-avoid-page cursor-pointer ${
                      el.isFirstAfterHeading ? 'indent-0' : 'indent-6'
                    }`}
                    title="Double-click to jump to code"
                  >
                    {formatInlineLatex(el.content || '', doc)}
                  </p>
                );
              })}

              {/* References Section */}
              <ReferencesSection doc={doc} />

              {/* Flush Footnotes for Final Page */}
              <PageFootnotes doc={doc} targetPage={totalPages} />
            </div>
          </div>
        )}
      </div>

      {/* Compiler Diagnostics Bar */}
      <LatexDiagnosticsBar diagnostics={doc.diagnostics} onJumpToLine={handleJumpToLine} />
    </div>
  );
};
