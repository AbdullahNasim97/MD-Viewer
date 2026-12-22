import React from 'react';
import { formatInlineLatex } from '../../latex/latexStyler';
import { LatexASTNode, ParsedLatexDocument } from '../../latex/types';

interface ListRendererProps {
  el: LatexASTNode;
  doc: ParsedLatexDocument;
  onJumpToLine: (line?: number) => void;
}

export const ListRenderer: React.FC<ListRendererProps> = ({ el, doc, onJumpToLine }) => (
  <div data-line={el.lineNumber} onDoubleClick={() => onJumpToLine(el.lineNumber)} className="my-2.5 pl-4 space-y-1 break-inside-avoid text-justify">
    {el.listItemsParsed?.map((item, i) => (
      <div key={i} className="flex items-start">
        {el.listType !== 'description' && (
          <span className="shrink-0 min-w-6 pr-1.5 font-semibold text-neutral-700 dark:text-neutral-300">
            {formatInlineLatex(item.numberStr ?? '', doc)}
          </span>
        )}
        <div className="flex-1">
          {el.listType === 'description' && item.customLabel && (
            <strong className="mr-1.5 text-neutral-950 dark:text-neutral-100">{formatInlineLatex(item.customLabel, doc)}</strong>
          )}
          {formatInlineLatex(item.text, doc)}
          {item.children?.map((child, c) => <ListRenderer key={c} el={child} doc={doc} onJumpToLine={onJumpToLine} />)}
        </div>
      </div>
    ))}
  </div>
);
