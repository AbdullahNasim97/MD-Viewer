import React, { useEffect, useMemo, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { LatexASTNode, ParsedLatexDocument } from '../../latex/types';
import { formatInlineLatex, parseDimension } from '../../latex/latexStyler';
import { resolveDocumentPath, toFileUrl } from '../../utils/documentPaths';

// \includegraphics may omit the extension; try what pdflatex would find (except PDF)
const IMPLICIT_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.svg', '.gif', '.webp'];

const GraphicPlaceholder: React.FC<{ file?: string; draft?: boolean; height: string }> = ({ file, draft, height }) => (
  <div
    className={`${height} border border-dashed flex flex-col items-center justify-center gap-1 text-xs ${
      draft
        ? 'border-amber-400/70 text-amber-700 dark:text-amber-300 bg-amber-50/50 dark:bg-amber-500/5'
        : 'border-neutral-300 dark:border-neutral-700 text-neutral-500 dark:text-neutral-400'
    }`}
  >
    <ImageOff className="w-5 h-5 opacity-50" />
    <span className="font-mono text-[11px]">{file || 'image'}</span>
    {draft && <span className="text-[10px] uppercase tracking-wider opacity-80">Draft mode</span>}
  </div>
);

/** Loads an \includegraphics file relative to the document, or shows a placeholder. */
const LatexGraphic: React.FC<{ file?: string; documentPath?: string; draft?: boolean; height: string }> = ({
  file,
  documentPath,
  draft,
  height,
}) => {
  const candidates = useMemo(() => {
    if (!file || !documentPath || draft) return [];
    const names = /\.[a-z0-9]+$/i.test(file) ? [file] : IMPLICIT_EXTENSIONS.map((ext) => file + ext);
    return names
      .map((name) => resolveDocumentPath(documentPath, name))
      .filter((p): p is string => !!p && !/\.(pdf|eps|ps)$/i.test(p))
      .map(toFileUrl);
  }, [file, documentPath, draft]);

  const [attempt, setAttempt] = useState(0);
  useEffect(() => setAttempt(0), [candidates]);

  if (attempt >= candidates.length) return <GraphicPlaceholder file={file} draft={draft} height={height} />;
  return (
    <img
      src={candidates[attempt]}
      alt={file}
      onError={() => setAttempt((a) => a + 1)}
      className="max-w-full max-h-[480px] mx-auto object-contain"
    />
  );
};

export const FigureRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
  slug: string;
  draftMode?: boolean;
  documentPath?: string;
  onJumpToLine: (line?: number) => void;
}> = ({ el, doc, slug, draftMode, documentPath, onJumpToLine }) => (
  <figure id={slug} data-line={el.lineNumber} onDoubleClick={() => onJumpToLine(el.lineNumber)} className="my-5 text-center break-inside-avoid">
    {el.subfigures && el.subfigures.length > 0 ? (
      <div className="flex items-start justify-center gap-4 flex-wrap mb-2">
        {el.subfigures.map((sub, sIdx) => (
          <div key={sIdx} id={sub.label} style={{ width: sub.width ? parseDimension(sub.width) : '45%' }} className="flex flex-col items-center">
            <LatexGraphic file={sub.content} documentPath={documentPath} draft={draftMode} height="h-28 w-full" />
            {sub.caption && (
              <span className="mt-1 text-[11px]">
                ({sub.subLetter}) {formatInlineLatex(sub.caption, doc)}
              </span>
            )}
          </div>
        ))}
      </div>
    ) : (
      <LatexGraphic file={el.content} documentPath={documentPath} draft={draftMode} height="h-36" />
    )}
    {el.caption && (
      <figcaption className="mt-2 text-xs text-center">
        <span className="font-bold">Figure {el.figNumber || 1}:</span> {formatInlineLatex(el.caption, doc)}
      </figcaption>
    )}
  </figure>
);

export const WrapFigureRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
  documentPath?: string;
}> = ({ el, doc, documentPath }) => {
  const isRight = el.floatPos?.toLowerCase() !== 'l';
  return (
    <div
      data-line={el.lineNumber}
      style={{
        float: isRight ? 'right' : 'left',
        width: el.width ? parseDimension(el.width) : '40%',
        marginLeft: isRight ? '1.5rem' : '0',
        marginRight: isRight ? '0' : '1.5rem',
        marginBottom: '1rem',
      }}
      className="my-2 text-center break-inside-avoid"
    >
      <LatexGraphic file={el.content} documentPath={documentPath} height="h-24" />
      {el.caption && (
        <div className="mt-1.5 text-[11px] text-center">
          <span className="font-bold">Figure {el.figNumber}:</span> {formatInlineLatex(el.caption, doc)}
        </div>
      )}
    </div>
  );
};
