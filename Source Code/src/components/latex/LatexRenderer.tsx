import React, { useCallback, useMemo, useState } from 'react';
import { Columns, Moon, Sun, SunMoon } from 'lucide-react';
import { latexParser } from '../../latex';
import { LatexASTNode, ParsedLatexDocument } from '../../latex/types';
import { formatInlineLatex, renderKaTeX } from '../../latex/latexStyler';
import { LatexDiagnosticsBar } from '../../latex/LatexDiagnosticsBar';
import { useViewer } from '../../context/ViewerContext';
import { ViewerSettings } from '../../types';
import { isDarkTheme } from '../../utils/theme';
import { revealTextareaLine } from '../editor/editorMetrics';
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
} from '.';

type PaperTheme = NonNullable<ViewerSettings['latexPaperTheme']>;

const PAPER_OPTIONS: { id: PaperTheme; label: string; icon: React.ReactNode }[] = [
  { id: 'auto', label: 'Match app theme', icon: <SunMoon className="w-3.5 h-3.5" /> },
  { id: 'light', label: 'Light page', icon: <Sun className="w-3.5 h-3.5" /> },
  { id: 'dark', label: 'Dark page', icon: <Moon className="w-3.5 h-3.5" /> },
];

const ALIGN_CLASSES = { center: 'text-center', left: 'text-left', right: 'text-right', justify: 'text-justify' } as const;

const HEADING_CLASSES = {
  section: 'text-xl mt-7 mb-2.5',
  subsection: 'text-lg mt-5 mb-2',
  subsubsection: 'text-base mt-4 mb-1.5',
} as const;

interface LatexRendererProps {
  content: string;
  className?: string;
  draftMode?: boolean;
}

interface NodeViewProps {
  el: LatexASTNode;
  idx: number;
  doc: ParsedLatexDocument;
  draftMode: boolean;
  isDarkPaper: boolean;
  documentPath?: string;
  onJumpToLine: (line?: number) => void;
}

/** Renders one parsed block. Every block maps back to its source line for editor sync. */
const LatexNodeView = React.memo(function LatexNodeView({ el, idx, doc, draftMode, isDarkPaper, documentPath, onJumpToLine }: NodeViewProps) {
  const slug = el.label || `node-${idx}`;
  const sourceProps = { 'data-line': el.lineNumber, onDoubleClick: () => onJumpToLine(el.lineNumber) };

  switch (el.type) {
    case 'toc':
      return <TableOfContentsRenderer items={doc.tocItems} />;
    case 'lof':
      return <ListOfFiguresRenderer figures={doc.figuresList} />;
    case 'lot':
      return <ListOfTablesRenderer tables={doc.tablesList} />;
    case 'index':
      return <IndexRenderer doc={doc} page={el.page} />;
    case 'pagebreak':
      return (
        <>
          <PageFootnotes doc={doc} targetPage={el.pageNumber ? el.pageNumber - 1 : 1} />
          <div {...sourceProps} className="pagebreak-divider relative my-8 py-2 flex items-center justify-center select-none no-print">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-dashed border-neutral-300 dark:border-neutral-700" />
            </div>
            <span className="relative px-3 py-0.5 bg-inherit text-[10px] font-sans uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              Page {el.pageNumber}
            </span>
          </div>
        </>
      );
    case 'abstract':
      return (
        <div {...sourceProps}>
          <AbstractRenderer el={el} doc={doc} />
          {doc.keywords.length > 0 && (
            <p className="mx-8 -mt-3 mb-6 text-xs text-justify">
              <em className="font-bold">Keywords—</em>
              {doc.keywords.map((k, i) => (
                <React.Fragment key={k}>{i > 0 && ', '}{formatInlineLatex(k, doc)}</React.Fragment>
              ))}
            </p>
          )}
        </div>
      );
    case 'verse':
      return <VerseRenderer el={el} doc={doc} />;
    case 'quote':
      return <QuoteRenderer el={el} doc={doc} onJumpToLine={onJumpToLine} />;
    case 'minipage':
      return <MinipageRenderer el={el} doc={doc} />;
    case 'multicols':
      return <MulticolsRenderer el={el} doc={doc} />;
    case 'list':
      return <ListRenderer el={el} doc={doc} onJumpToLine={onJumpToLine} />;
    case 'code':
      return <CodeListingRenderer el={el} isPrintWhite={!isDarkPaper} onJumpToLine={onJumpToLine} />;
    case 'diagram':
      return <DiagramRenderer el={el} onJumpToLine={onJumpToLine} />;
    case 'section':
    case 'subsection':
    case 'subsubsection': {
      const Tag = el.type === 'section' ? 'h2' : el.type === 'subsection' ? 'h3' : 'h4';
      return (
        <Tag id={slug} {...sourceProps} className={`${HEADING_CLASSES[el.type]} font-bold font-serif text-left break-after-avoid text-neutral-950 dark:text-neutral-100`}>
          {el.numberPrefix}{el.title && formatInlineLatex(el.title, doc)}
        </Tag>
      );
    }
    case 'paragraph':
    case 'subparagraph':
      return (
        <p {...sourceProps} className={`mb-3 ${el.type === 'subparagraph' ? 'pl-6' : ''}`}>
          <strong className="font-bold mr-2 text-neutral-950 dark:text-neutral-100">
            {el.title && formatInlineLatex(el.title, doc)}
          </strong>
          {formatInlineLatex(el.content || '', doc)}
        </p>
      );
    case 'math':
      return (
        <div id={slug} {...sourceProps} className="my-4 py-1 flex items-center justify-between break-inside-avoid">
          <div className="flex-1 flex justify-center py-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {renderKaTeX(el.content || '', true)}
          </div>
          {el.eqNumber && <span className="text-xs font-serif ml-4 shrink-0">({el.eqNumber})</span>}
        </div>
      );
    case 'figure':
      return (
        <FigureRenderer el={el} doc={doc} slug={slug} draftMode={draftMode} documentPath={documentPath} onJumpToLine={onJumpToLine} />
      );
    case 'wrapfigure':
      return <WrapFigureRenderer el={el} doc={doc} documentPath={documentPath} />;
    case 'table':
      return <TableRenderer el={el} doc={doc} slug={slug} onJumpToLine={onJumpToLine} />;
    case 'theorem':
      return <TheoremRenderer el={el} doc={doc} slug={slug} onJumpToLine={onJumpToLine} />;
    case 'proof':
      return <ProofRenderer el={el} doc={doc} onJumpToLine={onJumpToLine} />;
    case 'algorithm':
      return <AlgorithmRenderer el={el} slug={slug} onJumpToLine={onJumpToLine} />;
    case 'marginpar':
      return (
        <aside {...sourceProps} className="my-2 pl-2 border-l-2 border-amber-500/70 text-[11px] italic font-sans text-neutral-600 dark:text-neutral-400 break-inside-avoid">
          {formatInlineLatex(el.content || '', doc)}
        </aside>
      );
    default: {
      // Text inside center/flushleft/flushright is aligned and never indented
      const layout = el.align ? `${ALIGN_CLASSES[el.align]} indent-0` : el.isFirstAfterHeading ? 'indent-0' : 'indent-6';
      return (
        <p {...sourceProps} className={`mb-3 break-inside-avoid-page ${layout}`}>
          {formatInlineLatex(el.content || '', doc)}
        </p>
      );
    }
  }
});

export const LatexRenderer: React.FC<LatexRendererProps> = ({ content, className = '', draftMode = false }) => {
  const { editorTextareaRef, theme, settings, updateSettings, activeDocument } = useViewer();

  const doc = useMemo(() => latexParser.parse(content), [content]);

  // null = follow the document's own \documentclass[twocolumn] option
  const [columnsOverride, setColumnsOverride] = useState<boolean | null>(null);
  const isTwoColumn = columnsOverride ?? doc.geometry.columns === 2;

  const paperTheme: PaperTheme = settings.latexPaperTheme ?? 'auto';
  const isDarkPaper = paperTheme === 'auto' ? isDarkTheme(theme) : paperTheme === 'dark';
  const lightPaperClass = theme === 'sepia' ? 'bg-[#fbf7ee] text-[#2d2417]' : 'bg-white text-neutral-900';

  // Stable so memoized blocks don't re-render on unrelated app state changes
  const handleJumpToLine = useCallback(
    (lineNumber?: number) => {
      const textarea = editorTextareaRef?.current;
      if (textarea && lineNumber && lineNumber > 0) revealTextareaLine(textarea, lineNumber);
    },
    [editorTextareaRef]
  );

  const pageWidth = doc.isBeamer ? '960px' : '816px';
  const totalPages = useMemo(() => Math.max(1, ...doc.nodes.map((n) => n.page ?? 1)), [doc.nodes]);
  const lineHeight = doc.geometry.lineSpacing === 2.0 ? '2' : doc.geometry.lineSpacing === 1.5 ? '1.75' : '1.5';

  return (
    <div style={{ width: pageWidth }} className={`mx-auto select-text font-serif print:!max-w-none print:!w-full print:!m-0 print:!p-0 ${className}`}>
      {/* Preview controls */}
      <div className="no-print flex items-center justify-between pb-2 mb-3 text-[11px] font-sans select-none text-neutral-500 dark:text-neutral-400">
        <span>{doc.isBeamer ? 'Beamer slides' : `${totalPages} page${totalPages === 1 ? '' : 's'}`}</span>
        <div className="flex items-center gap-2">
          {!doc.isBeamer && (
            <button
              onClick={() => setColumnsOverride(!isTwoColumn)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded border transition-colors ${
                isTwoColumn
                  ? 'border-blue-500/50 text-blue-600 dark:text-blue-400 bg-blue-500/10'
                  : 'border-neutral-300 dark:border-neutral-700 hover:bg-neutral-200/60 dark:hover:bg-neutral-800'
              }`}
              title="Toggle two-column layout"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>{isTwoColumn ? 'Two columns' : 'One column'}</span>
            </button>
          )}
          <div className="flex rounded border border-neutral-300 dark:border-neutral-700 overflow-hidden" role="group" aria-label="Page colour">
            {PAPER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => updateSettings({ latexPaperTheme: opt.id })}
                title={opt.label}
                aria-pressed={paperTheme === opt.id}
                className={`px-2 py-1 transition-colors ${
                  paperTheme === opt.id
                    ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100'
                    : 'hover:bg-neutral-200/60 dark:hover:bg-neutral-800'
                }`}
              >
                {opt.icon}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Page */}
      <div
        className={`latex-preview relative mx-auto shadow-md border overflow-hidden transition-colors ${
          isDarkPaper ? 'paper-dark bg-[#181a20] text-[#d5d8de] border-[#2a2e37]' : `paper-light ${lightPaperClass} border-neutral-300`
        } print:!p-0 print:!shadow-none print:!border-none print:!min-h-0 print:!overflow-visible print:!bg-white print:!text-black print:!max-w-none print:!w-full`}
        style={{
          width: pageWidth,
          minWidth: pageWidth,
          maxWidth: pageWidth,
          minHeight: doc.isBeamer ? '540px' : '1056px',
          padding: doc.isBeamer ? '32px' : '56px',
          lineHeight,
          boxSizing: 'border-box',
        }}
      >
        {doc.geometry.hasWatermark && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-5 select-none font-sans font-black text-7xl tracking-widest -rotate-45">
            {doc.geometry.watermarkText}
          </div>
        )}

        {doc.isBeamer ? (
          <div className="space-y-8">
            <header className="text-center pb-6 border-b border-neutral-300 dark:border-neutral-700">
              <h1 className="text-2xl font-bold mb-2 font-sans">{doc.title ? formatInlineLatex(doc.title, doc) : 'Presentation'}</h1>
              <p className="text-sm italic text-neutral-600 dark:text-neutral-400">
                {doc.authors.join(' · ')} {doc.date && `(${doc.date})`}
              </p>
            </header>
            {doc.nodes.filter((n) => n.type === 'frame').map((frame, fIdx) => (
              <section key={fIdx} data-line={frame.lineNumber} className="p-6 border rounded-sm border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-[#1d2027]">
                {frame.frameTitle && <h2 className="text-lg font-bold font-sans text-blue-700 dark:text-blue-300 mb-1">{frame.frameTitle}</h2>}
                {frame.frameSubtitle && <h3 className="text-xs font-sans text-neutral-500 mb-4">{frame.frameSubtitle}</h3>}
                <div className="text-sm leading-relaxed whitespace-pre-wrap">{formatInlineLatex(frame.content || '', doc)}</div>
              </section>
            ))}
          </div>
        ) : (
          <div className="relative">
            {doc.hasMaketitle && doc.title && (
              <header className="text-center mb-8 pb-4 border-b border-neutral-200 dark:border-neutral-700">
                <h1 className="text-2xl font-bold mb-3 leading-tight text-neutral-950 dark:text-neutral-50">{formatInlineLatex(doc.title, doc)}</h1>
                <div className="text-sm space-y-1 text-neutral-700 dark:text-neutral-300">
                  {doc.authors.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-x-8 gap-y-2">
                      {doc.authors.map((author, aIdx) => (
                        <div key={aIdx}>{formatInlineLatex(author, doc)}</div>
                      ))}
                    </div>
                  )}
                  {doc.affiliations.map((affiliation, aIdx) => (
                    <div key={aIdx} className="text-xs italic text-neutral-600 dark:text-neutral-400">
                      {formatInlineLatex(affiliation, doc)}
                    </div>
                  ))}
                  {doc.date && <div className="text-xs text-neutral-500 italic mt-1">{doc.date}</div>}
                </div>
              </header>
            )}

            <div
              style={{
                columnCount: isTwoColumn ? 2 : 1,
                columnGap: '2.5rem',
                columnRule: isTwoColumn ? '1px solid rgba(150, 150, 150, 0.2)' : 'none',
              }}
              className="text-justify text-[13px] leading-relaxed"
            >
              {doc.nodes.map((el, idx) => (
                <LatexNodeView key={idx} el={el} idx={idx} doc={doc} draftMode={draftMode} isDarkPaper={isDarkPaper} documentPath={activeDocument?.path} onJumpToLine={handleJumpToLine} />
              ))}
              <ReferencesSection doc={doc} />
              <PageFootnotes doc={doc} targetPage={totalPages} />
            </div>
          </div>
        )}
      </div>

      <LatexDiagnosticsBar diagnostics={doc.diagnostics} onJumpToLine={handleJumpToLine} />
    </div>
  );
};
