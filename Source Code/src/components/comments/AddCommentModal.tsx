import React, { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { CommentTag } from '../../types';
import { Button } from '../ui/Button';
import { ModalDialog } from '../ui/ModalDialog';
import { COMMENT_TAGS } from './commentTags';

export const AddCommentModal: React.FC = () => {
  const { activeCommentTarget, setActiveCommentTarget, addComment, updateComment, comments } = useViewer();
  const { line, selectedText, existingCommentId } = activeCommentTarget ?? {};
  const existing = comments.find((c) => c.id === existingCommentId);
  const [text, setText] = useState(existing?.comment ?? '');
  const [tag, setTag] = useState<CommentTag>(existing?.tag ?? 'note');
  const close = () => setActiveCommentTarget(null);

  const save = () => {
    const comment = text.trim();
    if (!comment) return;
    if (existing) updateComment(existing.id, comment, tag);
    else addComment({ line, selectedText, comment, tag });
    close();
  };

  return (
    <ModalDialog
      isOpen
      size="sm"
      title={existing ? 'Edit note' : 'Add note'}
      icon={<MessageSquare className="w-4 h-4" />}
      onClose={close}
      footer={
        <>
          <span className="mr-auto text-2xs text-muted">Ctrl+Enter to save</span>
          <Button variant="ghost" onClick={close}>Cancel</Button>
          <Button variant="primary" onClick={save} disabled={!text.trim()}>Save note</Button>
        </>
      }
    >
      <div className="space-y-3">
        {selectedText ? (
          <blockquote className="px-2.5 py-1.5 border-l-2 border-blue-500 bg-neutral-50 dark:bg-surface italic max-h-24 overflow-y-auto">“{selectedText}”</blockquote>
        ) : (
          line && <p className="text-muted">Line {line}</p>
        )}
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Tag">
          {COMMENT_TAGS.map(({ id, label, dot }) => (
            <button
              key={id}
              role="radio"
              aria-checked={tag === id}
              onClick={() => setTag(id)}
              className={`px-2 py-1 rounded border flex items-center gap-1.5 ${
                tag === id ? 'border-blue-400 dark:border-blue-600 bg-blue-50 dark:bg-blue-950/60' : 'border-transparent bg-neutral-50 dark:bg-raised hover:bg-neutral-100 dark:hover:bg-hover'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${dot}`} />
              {label}
            </button>
          ))}
        </div>
        <textarea
          autoFocus
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key === 'Enter' && save()}
          placeholder="Write a note"
          aria-label="Note"
          className="w-full p-2.5 rounded resize-none leading-relaxed bg-white dark:bg-surface border border-neutral-300 dark:border-line outline-none focus:border-blue-500"
        />
      </div>
    </ModalDialog>
  );
};
