import React from 'react';
import { LatexASTNode, ParsedLatexDocument } from '../../latex/types';
import { formatInlineLatex, parseDimension } from '../../latex/latexStyler';

export const AbstractRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
}> = ({ el, doc }) => {
  return (
    <div className="my-6 mx-8 text-center break-inside-avoid">
      <h3 className="font-serif font-bold text-sm uppercase tracking-wider mb-2 text-black dark:text-gray-100">
        Abstract
      </h3>
      <div className="text-xs leading-relaxed text-justify font-serif text-gray-800 dark:text-gray-200">
        {formatInlineLatex(el.content || '', doc)}
      </div>
    </div>
  );
};

export const VerseRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
}> = ({ el, doc }) => {
  return (
    <div className="my-4 mx-10 text-xs font-serif leading-relaxed text-gray-800 dark:text-gray-200 break-inside-avoid space-y-1">
      {el.verseLines?.map((vLine, vIdx) => (
        <div key={vIdx} className={vLine === '' ? 'h-3' : 'pl-4 -indent-4'}>
          {formatInlineLatex(vLine, doc)}
        </div>
      ))}
    </div>
  );
};

export const QuoteRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
  onJumpToLine: (line?: number) => void;
}> = ({ el, doc, onJumpToLine }) => {
  const isQuotation = el.quoteType === 'quotation';
  return (
    <blockquote
      onDoubleClick={() => onJumpToLine(el.lineNumber)}
      className={`my-4 mx-8 text-xs font-serif leading-relaxed text-gray-800 dark:text-gray-200 text-justify break-inside-avoid cursor-pointer ${
        isQuotation ? 'indent-6' : 'indent-0'
      }`}
      title="Double-click to jump to code"
    >
      {formatInlineLatex(el.content || '', doc)}
    </blockquote>
  );
};

export const MinipageRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
}> = ({ el, doc }) => {
  const cssWidth = el.width ? parseDimension(el.width) : '48%';
  return (
    <div
      style={{ width: cssWidth, maxWidth: '100%' }}
      className="inline-block align-top p-2 my-2 border border-dashed border-gray-300 dark:border-gray-700 text-xs leading-relaxed break-inside-avoid"
    >
      {formatInlineLatex(el.content || '', doc)}
    </div>
  );
};

export const MulticolsRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
}> = ({ el, doc }) => {
  return (
    <div
      style={{ columnCount: el.colsCount || 2, columnGap: '2rem' }}
      className="my-4 text-xs leading-relaxed text-justify font-serif break-inside-avoid"
    >
      {formatInlineLatex(el.content || '', doc)}
    </div>
  );
};

export const ListRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
  onJumpToLine: (line?: number) => void;
}> = ({ el, doc, onJumpToLine }) => {
  return (
    <div
      onDoubleClick={() => onJumpToLine(el.lineNumber)}
      className="my-2.5 pl-4 space-y-1 break-inside-avoid text-justify cursor-pointer"
      title="Double-click to jump to code"
    >
      {el.listItemsParsed && el.listItemsParsed.length > 0 ? (
        el.listItemsParsed.map((item, i) => (
          <div key={i} className="flex items-start">
            {el.listType === 'description' ? (
              <div className="flex-1 text-xs">
                {item.customLabel && (
                  <strong className="font-bold font-serif mr-1.5 text-black dark:text-gray-100">
                    {item.customLabel}
                  </strong>
                )}
                <span>{formatInlineLatex(item.text, doc)}</span>
              </div>
            ) : (
              <>
                <span className="shrink-0 w-6 font-serif text-xs font-semibold text-gray-700 dark:text-gray-300">
                  {item.customLabel || item.numberStr || (el.isOrdered ? `${i + 1}.` : '•')}
                </span>
                <div className="flex-1 text-xs font-serif">{formatInlineLatex(item.text, doc)}</div>
              </>
            )}
          </div>
        ))
      ) : (
        el.items?.map((item, i) => (
          <div key={i} className="text-xs font-serif">
            {formatInlineLatex(item, doc)}
          </div>
        ))
      )}
    </div>
  );
};

export const CodeListingRenderer: React.FC<{
  el: LatexASTNode;
  isPrintWhite: boolean;
  onJumpToLine: (line?: number) => void;
}> = ({ el, isPrintWhite, onJumpToLine }) => {
  return (
    <div className="my-4 break-inside-avoid">
      {el.listingCaption && (
        <div className="text-xs font-serif font-bold text-black dark:text-gray-100 mb-1">
          Listing {el.listingNumber || 1}: {el.listingCaption}
        </div>
      )}
      <pre
        onDoubleClick={() => onJumpToLine(el.lineNumber)}
        className={`p-3 font-mono text-[11px] overflow-x-auto border break-inside-avoid cursor-pointer ${
          isPrintWhite
            ? 'bg-gray-50 text-gray-900 border-gray-300'
            : 'bg-[#10131a] text-gray-100 border-gray-800'
        }`}
        title="Double-click to jump to code"
      >
        <code>{el.content}</code>
      </pre>
    </div>
  );
};

export const DiagramRenderer: React.FC<{
  el: LatexASTNode;
  onJumpToLine: (line?: number) => void;
}> = ({ el, onJumpToLine }) => {
  return (
    <div
      onDoubleClick={() => onJumpToLine(el.lineNumber)}
      className="my-4 p-4 border border-dashed border-gray-400 dark:border-gray-600 bg-gray-50/80 dark:bg-[#151922] text-center break-inside-avoid cursor-pointer"
      title="Double-click to jump to code"
    >
      <span className="text-[11px] font-mono text-gray-500">[TikZ / Vector Diagram]</span>
      <pre className="text-[10px] font-mono text-gray-600 dark:text-gray-400 mt-2 text-left overflow-x-auto">
        {el.content}
      </pre>
    </div>
  );
};
