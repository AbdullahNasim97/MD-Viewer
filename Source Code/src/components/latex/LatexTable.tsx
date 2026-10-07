import React from 'react';
import { LatexASTNode, ParsedLatexDocument } from '../../latex/types';
import { formatInlineLatex } from '../../latex/latexStyler';

export const TableRenderer: React.FC<{
  el: LatexASTNode;
  doc: ParsedLatexDocument;
  slug: string;
  onJumpToLine: (line?: number) => void;
}> = ({ el, doc, slug, onJumpToLine }) => {
  const hasVertBorders = el.colSpec?.includes('|');

  return (
    <div
      id={slug}
      onDoubleClick={() => onJumpToLine(el.lineNumber)}
      className="my-5 overflow-x-auto text-center break-inside-avoid cursor-pointer"
      title="Double-click to jump to code"
    >
      {el.caption && (
        <p className="mb-2 text-xs font-serif text-center">
          <strong className="font-bold">Table {el.tableNumber || 1}:</strong>{' '}
          <span>{formatInlineLatex(el.caption, doc)}</span>
        </p>
      )}
      <table
        className={`min-w-full border-t-2 border-b-2 border-black dark:border-gray-300 text-xs ${
          hasVertBorders ? 'border-l border-r' : ''
        }`}
      >
        {el.tableRows && el.tableRows.length > 0 && (
          <tbody>
            {el.tableRows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className={
                  rIdx === 0
                    ? 'border-b border-black dark:border-gray-400 font-bold'
                    : 'border-b border-gray-200 dark:border-gray-800'
                }
              >
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-3 py-1.5 text-center ${
                      hasVertBorders && cIdx > 0 ? 'border-l border-black/30 dark:border-gray-600' : ''
                    }`}
                  >
                    {formatInlineLatex(cell, doc)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        )}
      </table>
    </div>
  );
};
