import React from 'react';
import { formatInlineLatex } from '../../latex/latexStyler';
import type { ParsedLatexDocument } from '../../latex/types';
import { NodeViewProps, sourceProps } from './nodeView';

export const PageFootnotes: React.FC<{ doc: ParsedLatexDocument; page: number }> = ({ doc, page }) => {
  const notes = doc.footnotes.filter((note) => (note.page ?? 1) === page);
  if (notes.length === 0) return null;
  return (
    <div className="mt-6 text-2xs space-y-1 break-inside-avoid">
      <div className="w-24 border-t border-neutral-500" />
      {notes.map((note) => (
        <div id={`fn-${note.number}`} key={note.number}><sup className="mr-1">{note.number}</sup>{formatInlineLatex(note.text, doc)}</div>
      ))}
    </div>
  );
};

export const PageBreak: React.FC<NodeViewProps> = (props) => {
  const page = props.el.pageNumber ?? 2;
  return (
    <>
      <PageFootnotes doc={props.doc} page={page - 1} />
      <div className="hidden print:block break-after-page" />
      <div {...sourceProps(props)} className="pagebreak-divider my-8 flex items-center gap-3 text-2xs font-sans text-muted select-none no-print">
        <span className="flex-1 border-t border-dashed border-neutral-300 dark:border-neutral-700" />
        Page {page}
        <span className="flex-1 border-t border-dashed border-neutral-300 dark:border-neutral-700" />
      </div>
    </>
  );
};

export const Bibliography: React.FC<{ doc: ParsedLatexDocument }> = ({ doc }) => {
  if (doc.references.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-xl font-bold text-left text-neutral-950 dark:text-neutral-100">References</h2>
      <ol className="space-y-1.5 text-xs text-left">
        {doc.references.map((ref) => (
          <li id={`ref-${ref.key}`} key={ref.key} data-line={ref.lineNumber} className="flex gap-2 break-inside-avoid">
            <span className="shrink-0">[{ref.number}]</span>
            <span className="min-w-0">{formatInlineLatex(ref.text, doc)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
};
