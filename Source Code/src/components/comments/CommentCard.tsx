import React from 'react';
import { CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { CommentAnnotation } from '../../types';
import { IconButton } from '../ui/IconButton';
import { tagInfo } from './commentTags';

const SNIPPET_LENGTH = 70;

export const CommentCard: React.FC<{ item: CommentAnnotation }> = ({ item }) => {
  const { jumpToComment, toggleResolveComment, deleteComment, setActiveCommentTarget } = useViewer();
  const { label, badge } = tagInfo(item.tag);
  const { line, selectedText, resolved } = item;

  return (
    <article className="p-3 rounded-md border border-neutral-200 dark:border-line bg-white dark:bg-raised text-xs group">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className={`px-1.5 py-0.5 rounded text-2xs font-semibold ${badge}`}>{label}</span>
          {line && (
            <button onClick={() => jumpToComment(item)} className="text-blue-600 dark:text-blue-400 hover:underline">
              Line {line}
            </button>
          )}
        </div>
        <IconButton
          size="xs"
          icon={resolved ? <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Circle className="w-4 h-4" />}
          onClick={() => toggleResolveComment(item.id)}
          tooltip={resolved ? 'Mark as open' : 'Mark as resolved'}
        />
      </div>

      {selectedText && (
        <button
          onClick={() => jumpToComment(item)}
          title="Jump to this text"
          className="block w-full text-left mb-2 px-2 py-1 border-l-2 border-blue-500 bg-neutral-50 dark:bg-surface text-neutral-600 dark:text-neutral-300 italic"
        >
          “{selectedText.length > SNIPPET_LENGTH ? `${selectedText.slice(0, SNIPPET_LENGTH)}…` : selectedText}”
        </button>
      )}

      <p className={`leading-relaxed select-text whitespace-pre-wrap break-words ${resolved ? 'line-through text-muted' : 'text-neutral-800 dark:text-neutral-200'}`}>
        {item.comment}
      </p>

      <div className="mt-2 flex items-center justify-between text-2xs text-muted">
        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
        <div className="flex opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          <IconButton
            size="xs"
            icon={<Pencil className="w-3 h-3" />}
            onClick={() => setActiveCommentTarget({ line, selectedText, existingCommentId: item.id })}
            tooltip="Edit note"
          />
          <IconButton size="xs" variant="danger" icon={<Trash2 className="w-3 h-3" />} onClick={() => deleteComment(item.id)} tooltip="Delete note" />
        </div>
      </div>
    </article>
  );
};
