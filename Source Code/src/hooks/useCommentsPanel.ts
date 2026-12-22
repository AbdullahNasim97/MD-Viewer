import { useMemo, useState } from 'react';
import { useViewer } from '../context/ViewerContext';
import { CommentTag } from '../types';
import { commentsToMarkdown } from '../utils/commentExport';
import { downloadTextFile } from '../utils/downloadFile';
import { isComment } from '../utils/commentStorage';

export type StatusFilter = 'all' | 'open' | 'resolved';

export function useCommentsPanel() {
  const { activeFileComments, activeDocument, importComments, notify } = useViewer();
  const [tag, setTag] = useState<CommentTag | 'all'>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeFileComments.filter(
      (c) =>
        (tag === 'all' || c.tag === tag) &&
        (status === 'all' || c.resolved === (status === 'resolved')) &&
        (!q || `${c.comment}\n${c.selectedText ?? ''}`.toLowerCase().includes(q))
    );
  }, [activeFileComments, tag, status, query]);

  const resolved = activeFileComments.filter((c) => c.resolved).length;
  const counts = { all: activeFileComments.length, open: activeFileComments.length - resolved, resolved };

  const exportJson = () =>
    downloadTextFile(`${activeDocument.name}-notes.json`, JSON.stringify(activeFileComments, null, 2), 'application/json');

  const exportMarkdown = () =>
    downloadTextFile(`${activeDocument.name}-notes.md`, commentsToMarkdown(activeDocument.name, activeFileComments), 'text/markdown');

  const importJson = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      const valid = Array.isArray(parsed) ? parsed.filter(isComment) : [];
      if (valid.length === 0) notify(`"${file.name}" has no notes to import.`);
      else importComments(valid);
    } catch {
      notify(`"${file.name}" is not a valid notes file.`);
    }
  };

  return { tag, setTag, status, setStatus, query, setQuery, filtered, counts, exportJson, exportMarkdown, importJson };
}
