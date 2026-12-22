import React from 'react';
import { formatInlineLatex, renderKaTeX } from '../../latex/latexStyler';
import { latexHeadingId } from '../../utils/slug';
import { NodeViewProps, sourceProps } from './nodeView';

const STRONG = 'font-bold text-neutral-950 dark:text-neutral-100';
const HEADINGS = {
  part: ['h2', 'text-2xl mt-10 mb-6 !text-center'],
  chapter: ['h2', 'text-2xl mt-10 mb-5'],
  section: ['h2', 'text-xl mt-7 mb-2.5'],
  subsection: ['h3', 'text-lg mt-5 mb-2'],
  subsubsection: ['h4', 'text-base mt-4 mb-1.5'],
} as const;
const ALIGN = { center: 'text-center', left: 'text-left', right: 'text-right', justify: 'text-justify' } as const;

export const Heading: React.FC<NodeViewProps> = (props) => {
  const { el, doc } = props;
  const [Tag, className] = HEADINGS[el.type as keyof typeof HEADINGS];
  return (
    <Tag id={latexHeadingId(el.lineNumber ?? 0)} {...sourceProps(props)} className={`${className} ${STRONG} text-left break-after-avoid`}>
      {el.label && <span id={el.label} />}
      {el.numberPrefix && (el.type === 'chapter' || el.type === 'part' ? <span className="block mb-1 text-lg">{el.numberPrefix}</span> : el.numberPrefix)}
      {formatInlineLatex(el.title ?? '', doc)}
    </Tag>
  );
};

export const RunInHeading: React.FC<NodeViewProps> = (props) => {
  const { el, doc } = props;
  return (
    <p id={latexHeadingId(el.lineNumber ?? 0)} {...sourceProps(props)} className={`mb-3 ${el.type === 'subparagraph' ? 'pl-6' : ''}`}>
      <strong className={`${STRONG} mr-2`}>{formatInlineLatex(el.title ?? '', doc)}</strong>
      {formatInlineLatex(el.content ?? '', doc)}
    </p>
  );
};

export const TextBlock: React.FC<NodeViewProps> = (props) => {
  const { el, doc } = props;
  // Text inside center, flushleft and flushright is aligned and never indented
  const layout = el.align ? `${ALIGN[el.align]} indent-0` : el.isFirstAfterHeading ? 'indent-0' : 'indent-6';
  return <p {...sourceProps(props)} className={`mb-3 break-inside-avoid-page ${layout}`}>{formatInlineLatex(el.content ?? '', doc)}</p>;
};

export const MathBlock: React.FC<NodeViewProps> = (props) => (
  <div id={props.id} {...sourceProps(props)} className="my-4 py-1 flex items-center justify-between break-inside-avoid">
    <div className="flex-1 min-w-0 py-1 overflow-x-auto overflow-y-hidden scrollbar-none">
      {/* Not flex centring: that would hide the start of an equation wider than its column */}
      <div className="w-fit mx-auto">{renderKaTeX(props.el.content ?? '', true)}</div>
    </div>
    {props.el.eqNumber && <span className="text-xs ml-4 shrink-0">({props.el.eqNumber})</span>}
  </div>
);

export const MarginNote: React.FC<NodeViewProps> = (props) => (
  <aside {...sourceProps(props)} className="my-2 pl-2 border-l-2 border-amber-500/70 text-2xs italic font-sans text-neutral-600 dark:text-neutral-400 break-inside-avoid">
    {formatInlineLatex(props.el.content ?? '', props.doc)}
  </aside>
);
