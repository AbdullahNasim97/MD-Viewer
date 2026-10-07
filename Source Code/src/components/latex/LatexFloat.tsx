import React from 'react';
import { BookOpen } from 'lucide-react';
import { LatexASTNode, ParsedLatexDocument } from '../../latex/types';
import { formatInlineLatex, parseDimension } from '../../latex/latexStyler';

export const FigureRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
  slug: string;
  draftMode?: boolean;
  isPrintWhite: boolean;
  onJumpToLine: (line?: number) => void;
}> = ({ el, doc, slug, draftMode, isPrintWhite, onJumpToLine }) => {
  return (
    <figure
      id={slug}
      data-line={el.lineNumber}
      onDoubleClick={() => onJumpToLine(el.lineNumber)}
      className="my-5 p-2 text-center break-inside-avoid cursor-pointer transition-all"
      title="Double-click to jump to code"
    >
      {el.subfigures && el.subfigures.length > 0 ? (
        <div className="flex items-start justify-center gap-4 flex-wrap mb-2">
          {el.subfigures.map((sub, sIdx) => (
            <div
              key={sIdx}
              id={sub.label}
              style={{ width: sub.width ? parseDimension(sub.width) : '45%' }}
              className="flex flex-col items-center"
            >
              <div className="w-full h-28 border-2 border-dashed flex flex-col items-center justify-center text-xs bg-gray-50 dark:bg-[#181c26] border-gray-300 dark:border-gray-700 text-gray-500">
                <BookOpen className="w-5 h-5 stroke-[1.5] mb-1 opacity-40" />
                <span className="font-mono text-[10px]">{sub.content || 'subfig.png'}</span>
              </div>
              {sub.caption && (
                <span className="mt-1 text-[11px] font-serif italic">
                  ({sub.subLetter}) {formatInlineLatex(sub.caption, doc)}
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div
          className={`h-36 border-2 border-dashed flex flex-col items-center justify-center text-xs ${
            draftMode
              ? 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-400 dark:border-amber-700 text-amber-800 dark:text-amber-300'
              : isPrintWhite
              ? 'bg-gray-50 border-gray-300 text-gray-500'
              : 'bg-[#181c26] border-gray-700 text-gray-400'
          }`}
        >
          <BookOpen className="w-7 h-7 stroke-[1.5] mb-1.5 opacity-40" />
          <span className="font-mono text-[11px] font-semibold">{el.content || 'figure_graphic.png'}</span>
          {draftMode && (
            <span className="text-[10px] uppercase font-mono tracking-wider opacity-80 mt-1">
              [Draft Mode Placeholder]
            </span>
          )}
        </div>
      )}
      {el.caption && (
        <figcaption className="mt-2 text-xs font-serif text-center italic">
          <strong className="font-bold not-italic">Figure {el.figNumber || 1}:</strong>{' '}
          {formatInlineLatex(el.caption, doc)}
        </figcaption>
      )}
    </figure>
  );
};

export const WrapFigureRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
}> = ({ el, doc }) => {
  const isRight = el.floatPos?.toLowerCase() !== 'l';
  const floatWidth = el.width ? parseDimension(el.width) : '40%';

  return (
    <div
      style={{
        float: isRight ? 'right' : 'left',
        width: floatWidth,
        marginLeft: isRight ? '1.5rem' : '0',
        marginRight: isRight ? '0' : '1.5rem',
        marginBottom: '1rem',
      }}
      className="my-2 p-2 text-center break-inside-avoid border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#151922]"
    >
      <div className="h-24 border-2 border-dashed flex flex-col items-center justify-center text-xs border-gray-300 dark:border-gray-700 text-gray-500">
        <BookOpen className="w-5 h-5 stroke-[1.5] mb-1 opacity-40" />
        <span className="font-mono text-[10px]">{el.content || 'wrapfig.png'}</span>
      </div>
      {el.caption && (
        <div className="mt-1.5 text-[11px] font-serif text-center italic">
          <strong className="font-bold not-italic">Figure {el.figNumber}:</strong>{' '}
          {formatInlineLatex(el.caption, doc)}
        </div>
      )}
    </div>
  );
};
