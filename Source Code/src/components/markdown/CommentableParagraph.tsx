import React, { useContext } from 'react';
import type { Components } from 'react-markdown';
import { toString as hastToString } from 'hast-util-to-string';
import { MessageSquare, Plus } from 'lucide-react';
import { MarkdownRenderContext } from './markdownContext';

/** A paragraph with a gutter button for line notes */
export const CommentableParagraph: Components['p'] = ({ node, children, ...props }) => {
  const { commentsByLine, onAddLineComment, onJumpToComment } = useContext(MarkdownRenderContext);
  const line = node?.position?.start.line;
  const lineComments = line ? commentsByLine.get(line) : undefined;

  return (
    <div id={line ? `line-${line}` : undefined} data-line={line} className="relative group/line">
      {line !== undefined && (
        <div className="absolute -left-8 top-0.5 flex items-center select-none no-print">
          {lineComments && lineComments.length > 0 ? (
            <button
              onClick={() => onJumpToComment(lineComments[0])}
              className="flex items-center space-x-0.5 px-1 py-0.5 bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 rounded text-[10px] font-bold border border-blue-300 dark:border-blue-800"
              title={`${lineComments.length} note(s) on line ${line}`}
            >
              <MessageSquare className="w-2.5 h-2.5" />
              <span>{lineComments.length}</span>
            </button>
          ) : (
            <button
              onClick={() => onAddLineComment(line, node ? hastToString(node).slice(0, 80) : undefined)}
              title={`Add Note to Line ${line}`}
              className="p-1 rounded-full bg-blue-500 hover:bg-blue-600 text-white opacity-0 group-hover/line:opacity-100 transition-opacity cursor-pointer"
            >
              <Plus className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
      )}
      <p className="m-0 text-neutral-800 dark:text-neutral-200 leading-relaxed" {...props}>
        {children}
      </p>
    </div>
  );
};
