import React from 'react';
import { LatexASTNode, ParsedLatexDocument } from '../../latex/types';
import { formatInlineLatex } from '../../latex/latexStyler';

export const TheoremRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
  slug: string;
  onJumpToLine: (line?: number) => void;
}> = ({ el, doc, slug, onJumpToLine }) => {
  const isItalic = ['theorem', 'lemma', 'corollary', 'proposition'].includes(el.theoremType || '');
  const typeLabel = (el.theoremType || 'theorem').charAt(0).toUpperCase() + (el.theoremType || 'theorem').slice(1);

  return (
    <div
      id={slug}
      onDoubleClick={() => onJumpToLine(el.lineNumber)}
      className="my-3 text-xs leading-relaxed break-inside-avoid font-serif cursor-pointer text-justify"
      title="Double-click to jump to code"
    >
      <strong className="font-bold mr-1.5 text-black dark:text-gray-100 font-serif">
        {typeLabel} {el.theoremNumber}{el.theoremTitle ? ` (${el.theoremTitle})` : ''}.
      </strong>
      <span className={isItalic ? 'italic font-serif' : 'font-serif'}>
        {formatInlineLatex(el.content || '', doc)}
      </span>
    </div>
  );
};

export const ProofRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
  onJumpToLine: (line?: number) => void;
}> = ({ el, doc, onJumpToLine }) => {
  return (
    <div
      onDoubleClick={() => onJumpToLine(el.lineNumber)}
      className="my-3 text-[13px] leading-relaxed break-inside-avoid text-justify font-serif cursor-pointer"
      title="Double-click to jump to code"
    >
      <span className="italic font-bold mr-1.5 text-black dark:text-gray-100">
        {el.proofTitle || 'Proof'}.
      </span>
      <span>{formatInlineLatex(el.content || '', doc)}</span>
      <span className="inline-block float-right text-sm leading-none font-mono select-none" title="Q.E.D.">
        &#9633;
      </span>
    </div>
  );
};

export const AlgorithmRenderer: React.FC<{
  el: LatexASTNode;
  slug: string;
  onJumpToLine: (line?: number) => void;
}> = ({ el, slug, onJumpToLine }) => {
  return (
    <div
      id={slug}
      onDoubleClick={() => onJumpToLine(el.lineNumber)}
      className="my-6 border-t-2 border-b-2 border-black dark:border-gray-300 py-2 break-inside-avoid text-xs font-mono select-text cursor-pointer"
      title="Double-click to jump to code"
    >
      {el.algTitle && (
        <div className="font-sans font-bold text-xs pb-1.5 mb-1.5 border-b border-black/60 dark:border-gray-400 text-black dark:text-gray-100 flex items-center justify-between">
          <span>Algorithm {el.algNumber}: {el.algTitle}</span>
          <span className="text-[10px] font-mono text-gray-400">Standard IEEE/ACM</span>
        </div>
      )}
      <div className="space-y-1 py-1">
        {el.algLines?.map((line, lIdx) => (
          <div key={lIdx} className="flex items-start">
            <span className="w-6 text-right text-gray-400 select-none pr-3 text-[10px] font-mono">
              {line.lineNumber}:
            </span>
            <div
              style={{ paddingLeft: `${line.indent * 1.25}rem` }}
              className="flex-1 text-gray-800 dark:text-gray-200"
            >
              {line.text}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
