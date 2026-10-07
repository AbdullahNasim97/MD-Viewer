import React from 'react';
import { ParsedLatexDocument } from '../../latex/types';
import { formatInlineLatex } from '../../latex/latexStyler';

export const PageFootnotes: React.FC<{
  doc: ParsedLatexDocument;
  targetPage: number;
}> = ({ doc, targetPage }) => {
  const pageFns = doc.footnotes.filter((fn) => (fn.page || 1) === targetPage);
  if (pageFns.length === 0) return null;

  return (
    <div className="mt-6 pt-2 border-t border-black/20 dark:border-gray-700 text-[11px] font-serif space-y-1 break-inside-avoid no-print:opacity-90">
      <div className="w-14 border-t-2 border-black/50 dark:border-gray-500 mb-1.5" />
      {pageFns.map((fn) => (
        <div id={`fn-${fn.number}`} key={fn.number} className="flex items-start space-x-1.5">
          <span className="font-bold text-gray-500 shrink-0">[{fn.number}]</span>
          <span className="flex-1">{formatInlineLatex(fn.text, doc)}</span>
        </div>
      ))}
    </div>
  );
};

export const ReferencesSection: React.FC<{
  doc: ParsedLatexDocument;
}> = ({ doc }) => {
  if (doc.references.length === 0) return null;

  return (
    <div className="mt-8 pt-4 break-inside-avoid">
      <h2 className="text-xl font-bold font-serif text-left text-black dark:text-gray-100 mb-3">
        References
      </h2>
      <ol className="space-y-1.5 text-xs text-justify">
        {doc.references.map((ref) => (
          <li id={`ref-${ref.key}`} key={ref.key} className="flex items-start space-x-2">
            <span className="font-serif shrink-0">[{ref.number}]</span>
            <span className="flex-1">{formatInlineLatex(ref.text, doc)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
};
