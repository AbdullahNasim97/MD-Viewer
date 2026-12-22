import React from 'react';
import { formatInlineLatex } from '../../latex/latexStyler';
import { NodeViewProps, sourceProps } from './nodeView';

const ITALIC = ['theorem', 'lemma', 'corollary', 'proposition'];

export const Theorem: React.FC<NodeViewProps> = (props) => {
  const { el, id, doc } = props;
  const type = el.theoremType ?? 'theorem';
  return (
    <div id={id} {...sourceProps(props)} className="my-3 text-justify break-inside-avoid">
      <strong className="mr-1.5 text-neutral-950 dark:text-neutral-100">
        <span className="capitalize">{type}</span> {el.theoremNumber}
        {el.theoremTitle && <> ({formatInlineLatex(el.theoremTitle, doc)})</>}.
      </strong>
      <span className={ITALIC.includes(type) ? 'italic' : ''}>{formatInlineLatex(el.content ?? '', doc)}</span>
    </div>
  );
};

export const Proof: React.FC<NodeViewProps> = (props) => (
  <div {...sourceProps(props)} className="my-3 text-justify break-inside-avoid flow-root">
    <em className="mr-1.5">{formatInlineLatex(props.el.proofTitle || 'Proof', props.doc)}.</em>
    {formatInlineLatex(props.el.content ?? '', props.doc)}
    <span className="float-right" title="End of proof">□</span>
  </div>
);

export const Algorithm: React.FC<NodeViewProps> = (props) => {
  const { el, id, doc } = props;
  return (
    <div id={id} {...sourceProps(props)} className="my-6 py-2 text-xs text-left border-y-2 border-neutral-900 dark:border-neutral-300 break-inside-avoid">
      {el.algTitle && (
        <div className="pb-1.5 mb-1.5 border-b border-neutral-500">
          <strong>Algorithm {el.algNumber}</strong> {formatInlineLatex(el.algTitle, doc)}
        </div>
      )}
      {el.algLines?.map((line) => (
        <div key={line.lineNumber} className="flex py-0.5">
          <span className="w-7 pr-2 shrink-0 text-right text-2xs text-muted select-none">{line.lineNumber}:</span>
          <span style={{ paddingLeft: `${line.indent * 1.25}rem` }}>{formatInlineLatex(line.text, doc)}</span>
        </div>
      ))}
    </div>
  );
};
