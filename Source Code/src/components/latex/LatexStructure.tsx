import React from 'react';
import { formatInlineLatex, parseDimension } from '../../latex/latexStyler';
import { NodeViewProps, sourceProps } from './nodeView';

export const AbstractBlock: React.FC<NodeViewProps> = (props) => {
  const { el, doc } = props;
  return (
    <div {...sourceProps(props)} className="my-6 mx-8 text-xs text-justify break-inside-avoid">
      <h2 className="mb-2 text-sm text-center font-bold text-neutral-950 dark:text-neutral-100">Abstract</h2>
      <p>{formatInlineLatex(el.content ?? '', doc)}</p>
      {doc.keywords.length > 0 && (
        <p className="mt-3">
          <em className="font-bold">Keywords—</em>
          {doc.keywords.map((keyword, i) => (
            <React.Fragment key={i}>{i > 0 && ', '}{formatInlineLatex(keyword, doc)}</React.Fragment>
          ))}
        </p>
      )}
    </div>
  );
};

export const VerseBlock: React.FC<NodeViewProps> = (props) => (
  <div {...sourceProps(props)} className="my-4 mx-10 space-y-1 break-inside-avoid">
    {props.el.verseLines?.map((line, i) => (
      <div key={i} className={line ? 'pl-4 -indent-4' : 'h-3'}>{formatInlineLatex(line, props.doc)}</div>
    ))}
  </div>
);

export const QuoteBlock: React.FC<NodeViewProps> = (props) => (
  <blockquote {...sourceProps(props)} className={`my-4 mx-8 text-justify break-inside-avoid ${props.el.quoteType === 'quotation' ? 'indent-6' : 'indent-0'}`}>
    {formatInlineLatex(props.el.content ?? '', props.doc)}
  </blockquote>
);

export const Minipage: React.FC<NodeViewProps> = (props) => (
  <div {...sourceProps(props)} style={{ width: parseDimension(props.el.width || '0.48\\textwidth') }} className="inline-block align-top max-w-full my-2 pr-3 break-inside-avoid">
    {formatInlineLatex(props.el.content ?? '', props.doc)}
  </div>
);

export const Columns: React.FC<NodeViewProps> = (props) => (
  <div {...sourceProps(props)} style={{ columnCount: props.el.colsCount || 2, columnGap: '2rem' }} className="my-4 text-justify">
    {formatInlineLatex(props.el.content ?? '', props.doc)}
  </div>
);

const CODE = 'p-3 font-mono text-2xs text-left whitespace-pre-wrap break-words border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900/60';

export const CodeListing: React.FC<NodeViewProps> = (props) => (
  <figure {...sourceProps(props)} className="my-4 break-inside-avoid">
    {props.el.listingCaption && (
      <figcaption className="mb-1 text-xs"><strong>Listing {props.el.listingNumber ?? 1}:</strong> {formatInlineLatex(props.el.listingCaption, props.doc)}</figcaption>
    )}
    <pre className={CODE}>{props.el.content}</pre>
  </figure>
);

export const Diagram: React.FC<NodeViewProps> = (props) => (
  <figure {...sourceProps(props)} className="my-4 break-inside-avoid">
    <figcaption className="mb-1 text-2xs font-sans text-muted">TikZ drawing. The preview shows its source; LaTeX draws it.</figcaption>
    <pre className={CODE}>{props.el.content}</pre>
  </figure>
);
