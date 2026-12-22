import React from 'react';
import { formatInlineLatex, parseDimension } from '../../latex/latexStyler';
import { LatexGraphic } from './LatexGraphic';
import { NodeViewProps, sourceProps } from './nodeView';

const Caption: React.FC<NodeViewProps> = ({ el, doc }) =>
  el.caption ? <figcaption className="mt-2 text-xs"><strong>Figure {el.figNumber ?? 1}:</strong> {formatInlineLatex(el.caption, doc)}</figcaption> : null;

export const Figure: React.FC<NodeViewProps> = (props) => {
  const { el, id, doc, draftMode, documentPath } = props;
  return (
    <figure id={id} {...sourceProps(props)} className="my-5 text-center break-inside-avoid">
      {el.subfigures ? (
        <div className="flex flex-wrap items-start justify-center gap-4">
          {el.subfigures.map((sub) => (
            <div key={sub.subLetter} id={sub.label} style={{ width: parseDimension(sub.width || '0.45\\textwidth') }}>
              <LatexGraphic file={sub.content} documentPath={documentPath} draftMode={draftMode} />
              {sub.caption && <div className="mt-1 text-2xs">({sub.subLetter}) {formatInlineLatex(sub.caption, doc)}</div>}
            </div>
          ))}
        </div>
      ) : (
        <LatexGraphic file={el.content} documentPath={documentPath} draftMode={draftMode} />
      )}
      <Caption {...props} />
    </figure>
  );
};

export const WrapFigure: React.FC<NodeViewProps> = (props) => {
  const { el, id, draftMode, documentPath } = props;
  const isLeft = /^[li]$/i.test(el.floatPos ?? '');
  return (
    <figure
      id={id}
      {...sourceProps(props)}
      style={{ width: parseDimension(el.width || '0.4\\textwidth') }}
      className={`my-2 text-center break-inside-avoid ${isLeft ? 'float-left mr-6' : 'float-right ml-6'}`}
    >
      <LatexGraphic file={el.content} documentPath={documentPath} draftMode={draftMode} />
      <Caption {...props} />
    </figure>
  );
};
