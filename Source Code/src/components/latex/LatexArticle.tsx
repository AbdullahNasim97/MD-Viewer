import React from 'react';
import { formatInlineLatex } from '../../latex/latexStyler';
import type { ParsedLatexDocument } from '../../latex/types';
import { Bibliography, PageFootnotes } from './LatexFootnotes';
import { LatexNode } from './LatexNode';
import { nodeId, NodeViewProps } from './nodeView';

const TitleBlock: React.FC<{ doc: ParsedLatexDocument }> = ({ doc }) => (
  <header className="text-center mb-8">
    <h1 className="text-2xl font-bold mb-3 leading-tight text-neutral-950 dark:text-neutral-50">{formatInlineLatex(doc.title, doc)}</h1>
    <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm">
      {doc.authors.map((author, i) => <div key={i}>{formatInlineLatex(author, doc)}</div>)}
    </div>
    {doc.affiliations.map((affiliation, i) => <div key={i} className="mt-1 text-xs italic">{formatInlineLatex(affiliation, doc)}</div>)}
    {doc.date && <div className="mt-2 text-xs">{formatInlineLatex(doc.date, doc)}</div>}
  </header>
);

interface LatexArticleProps extends Pick<NodeViewProps, 'doc' | 'draftMode' | 'documentPath' | 'onJumpToLine'> {
  isTwoColumn: boolean;
  totalPages: number;
}

export const LatexArticle: React.FC<LatexArticleProps> = ({ isTwoColumn, totalPages, ...shared }) => {
  const { doc } = shared;
  return (
    <>
      {doc.hasMaketitle && doc.title && <TitleBlock doc={doc} />}
      <div className={`text-justify text-[14px] leading-[1.5] hyphens-auto ${isTwoColumn ? 'columns-2 gap-10' : ''}`}>
        {doc.nodes.map((el, i) => <LatexNode key={i} el={el} id={nodeId(el, i)} {...shared} />)}
        <Bibliography doc={doc} />
        <PageFootnotes doc={doc} page={totalPages} />
      </div>
    </>
  );
};

export const LatexSlides: React.FC<{ doc: ParsedLatexDocument }> = ({ doc }) => (
  <div className="space-y-8 font-sans">
    <header className="text-center py-10">
      <h1 className="text-2xl font-bold mb-2">{formatInlineLatex(doc.title || 'Presentation', doc)}</h1>
      {doc.authors.map((author, i) => <p key={i} className="text-sm">{formatInlineLatex(author, doc)}</p>)}
      {doc.date && <p className="text-xs mt-1">{formatInlineLatex(doc.date, doc)}</p>}
    </header>
    {doc.nodes.filter((node) => node.type === 'frame').map((frame, i) => (
      <section key={i} data-line={frame.lineNumber} className="min-h-80 p-8 border border-neutral-300 dark:border-neutral-700 break-inside-avoid">
        {frame.frameTitle && <h2 className="text-lg font-bold text-neutral-950 dark:text-neutral-50">{formatInlineLatex(frame.frameTitle, doc)}</h2>}
        {frame.frameSubtitle && <h3 className="text-xs">{formatInlineLatex(frame.frameSubtitle, doc)}</h3>}
        <div className="mt-4 text-sm leading-relaxed whitespace-pre-line">{formatInlineLatex(frame.content ?? '', doc)}</div>
      </section>
    ))}
  </div>
);
