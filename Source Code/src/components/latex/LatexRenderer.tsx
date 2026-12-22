import React, { useCallback, useMemo, useState } from 'react';
import { useViewer } from '../../context/ViewerContext';
import { latexParser } from '../../latex/latexParser';
import { isDarkTheme } from '../../utils/theme';
import { revealTextareaLine } from '../editor/editorMetrics';
import { LatexArticle, LatexSlides } from './LatexArticle';
import { LatexPreviewBar } from './LatexPreviewBar';
import { LatexProblems } from './LatexProblems';

const PAPER = 'latex-preview relative mx-auto shadow-md border overflow-hidden';
const PRINT = 'print:!p-0 print:!shadow-none print:!border-none print:!min-h-0 print:!overflow-visible print:!bg-white print:!text-black print:!w-full';
const LINE_HEIGHTS: Record<number, string> = { 1.5: '1.75', 2: '2' };

export const LatexRenderer: React.FC<{ content: string; draftMode?: boolean }> = ({ content, draftMode = false }) => {
  const { editorTextareaRef, theme, settings, updateSettings, activeDocument, zoomLevel } = useViewer();
  const doc = useMemo(() => latexParser.parse(content), [content]);

  // null follows the document's own \documentclass[twocolumn] option
  const [columnsOverride, setColumnsOverride] = useState<boolean | null>(null);
  const isTwoColumn = columnsOverride ?? doc.geometry.columns === 2;
  const totalPages = Math.max(1, ...doc.nodes.map((node) => node.page ?? 1));

  const paper = settings.latexPaperTheme ?? 'auto';
  const isDarkPaper = paper === 'auto' ? isDarkTheme(theme) : paper === 'dark';
  const lightPaper = theme === 'sepia' ? 'bg-[#fbf7ee] text-[#2d2417]' : 'bg-white text-neutral-900';

  // Stable, so blocks that did not change are not rendered again
  const jumpToLine = useCallback(
    (line?: number) => {
      if (editorTextareaRef.current && line) revealTextareaLine(editorTextareaRef.current, line);
    },
    [editorTextareaRef]
  );

  return (
    <div style={{ width: doc.isBeamer ? 960 : 816 }} className="mx-auto select-text font-serif print:!w-full print:!m-0">
      <LatexPreviewBar
        zoom={zoomLevel}
        summary={doc.isBeamer ? 'Slides' : `${totalPages} page${totalPages === 1 ? '' : 's'}`}
        isTwoColumn={doc.isBeamer ? undefined : isTwoColumn}
        onToggleColumns={() => setColumnsOverride(!isTwoColumn)}
        paper={paper}
        onPaperChange={(latexPaperTheme) => updateSettings({ latexPaperTheme })}
      />
      <div
        className={`${PAPER} ${PRINT} ${isDarkPaper ? 'paper-dark bg-[#181a20] text-[#d5d8de] border-line' : `paper-light ${lightPaper} border-neutral-300`}`}
        style={{ minHeight: doc.isBeamer ? 540 : 1056, padding: doc.isBeamer ? 32 : 56, lineHeight: LINE_HEIGHTS[doc.geometry.lineSpacing] ?? '1.5' }}
      >
        {doc.geometry.hasWatermark && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-5 font-sans font-black text-7xl -rotate-45">
            {doc.geometry.watermarkText}
          </div>
        )}
        {doc.isBeamer ? (
          <LatexSlides doc={doc} />
        ) : (
          <LatexArticle doc={doc} draftMode={draftMode} documentPath={activeDocument.path} onJumpToLine={jumpToLine} isTwoColumn={isTwoColumn} totalPages={totalPages} />
        )}
      </div>
      <LatexProblems problems={doc.diagnostics} onJumpToLine={jumpToLine} />
    </div>
  );
};
