import React from 'react';
import { Plus, Search } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { StatusFilter, useCommentsPanel } from '../../hooks/useCommentsPanel';
import { IconButton } from '../ui/IconButton';
import { COMMENT_TAGS } from './commentTags';

type FilterBarProps = Pick<
  ReturnType<typeof useCommentsPanel>,
  'tag' | 'setTag' | 'status' | 'setStatus' | 'query' | 'setQuery' | 'counts'
>;

const STATUSES: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'resolved', label: 'Done' },
];

export const CommentsFilterBar: React.FC<FilterBarProps> = ({ tag, setTag, status, setStatus, query, setQuery, counts }) => {
  const { setActiveCommentTarget } = useViewer();
  return (
    <div className="p-2 border-b border-neutral-200 dark:border-line space-y-2 text-xs">
      <div className="flex items-center gap-1">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Search notes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-7 pr-2 py-1 rounded bg-white dark:bg-raised border border-neutral-200 dark:border-line outline-none focus:border-blue-500"
          />
        </div>
        <IconButton size="xs" icon={<Plus className="w-4 h-4" />} onClick={() => setActiveCommentTarget({})} tooltip="Add a note to this document" />
      </div>

      <div className="flex items-center gap-2">
        <select
          value={tag}
          onChange={(e) => setTag(e.target.value as FilterBarProps['tag'])}
          aria-label="Filter by tag"
          className="px-1 py-0.5 rounded bg-white dark:bg-raised border border-neutral-200 dark:border-line outline-none"
        >
          <option value="all">All tags</option>
          {COMMENT_TAGS.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
        {STATUSES.map((s) => (
          <button
            key={s.id}
            onClick={() => setStatus(s.id)}
            className={status === s.id ? 'font-semibold text-neutral-900 dark:text-white' : 'text-muted hover:text-neutral-900 dark:hover:text-white'}
          >
            {s.label} ({counts[s.id]})
          </button>
        ))}
      </div>
    </div>
  );
};
