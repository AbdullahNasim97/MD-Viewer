import React from 'react';
import { formatInlineLatex } from '../../latex/latexStyler';
import { NodeViewProps, sourceProps } from './nodeView';

const ALIGN: Record<string, string> = { l: 'text-left', c: 'text-center', r: 'text-right' };

/** One alignment letter per column, such as ['l', 'c', 'p'] */
const columnLetters = (spec = '') =>
  spec.replace(/[@!><]\{(?:[^{}]|\{[^{}]*\})*\}/g, '').replace(/([pmb])\{[^{}]*\}/g, '$1').replace(/w\{([lcr])\}\{[^{}]*\}/g, '$1').match(/[a-zA-Z]/g) ?? [];

export const Table: React.FC<NodeViewProps> = (props) => {
  const { el, id, doc } = props;
  const letters = columnLetters(el.colSpec);
  const hasRules = el.colSpec?.includes('|');
  return (
    <div id={id} {...sourceProps(props)} className="my-5 overflow-x-auto text-center break-inside-avoid">
      {el.caption && <p className="mb-2 text-xs"><strong>Table {el.tableNumber ?? 1}:</strong> {formatInlineLatex(el.caption, doc)}</p>}
      <table className={`mx-auto text-xs border-y-2 border-neutral-900 dark:border-neutral-300 ${hasRules ? 'border-x' : ''}`}>
        <tbody>
          {el.tableRows?.map((row, r) => (
            <tr key={r} className={r === 0 ? 'border-b border-neutral-900 dark:border-neutral-400 font-bold' : ''}>
              {row.map((cell, c) => (
                <td key={c} className={`px-3 py-1.5 ${ALIGN[letters[c]] ?? 'text-left'} ${hasRules && c > 0 ? 'border-l border-neutral-400 dark:border-neutral-600' : ''}`}>
                  {formatInlineLatex(cell, doc)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
