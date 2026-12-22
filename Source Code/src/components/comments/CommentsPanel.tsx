import React, { useRef } from 'react';
import { MessageSquare } from 'lucide-react';
import { useCommentsPanel } from '../../hooks/useCommentsPanel';
import { CommentCard } from './CommentCard';
import { CommentsFilterBar } from './CommentsFilterBar';

const FOOTER_BUTTON =
  'px-2 py-1 rounded text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-hover disabled:opacity-40 disabled:pointer-events-none';

/** Notes tab of the inspector */
export const CommentsPanel: React.FC = () => {
  const panel = useCommentsPanel();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEmpty = panel.counts.all === 0;

  return (
    <div className="flex-1 min-h-0 flex flex-col select-none">
      <CommentsFilterBar {...panel} />

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {panel.filtered.map((item) => (
          <CommentCard key={item.id} item={item} />
        ))}
        {panel.filtered.length === 0 && (
          <div className="text-center py-10 px-4 text-xs text-muted">
            <MessageSquare className="w-7 h-7 mx-auto mb-2 opacity-40" />
            {isEmpty ? (
              <p>No notes yet. Select text in the preview, or point at a paragraph and click +, to add one.</p>
            ) : (
              <p>No notes match these filters.</p>
            )}
          </div>
        )}
      </div>

      <div className="px-2 py-1.5 border-t border-neutral-200 dark:border-line flex items-center gap-1 text-xs">
        <button onClick={panel.exportMarkdown} disabled={isEmpty} className={FOOTER_BUTTON}>Export .md</button>
        <button onClick={panel.exportJson} disabled={isEmpty} className={FOOTER_BUTTON}>Export .json</button>
        <button onClick={() => fileInputRef.current?.click()} className={`${FOOTER_BUTTON} ml-auto`}>Import</button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) panel.importJson(file);
            e.target.value = '';
          }}
        />
      </div>
    </div>
  );
};
