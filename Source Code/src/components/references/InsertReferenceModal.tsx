import React, { useMemo, useState } from 'react';
import { Bookmark, Plus } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { useInsertDialog } from '../../hooks/useInsertDialog';
import { detectStyle, findReferences, formatCitation } from '../../services/references';
import { Button } from '../ui/Button';
import { ModalDialog } from '../ui/ModalDialog';
import { TextInput } from '../ui/TextInput';

export const InsertReferenceModal: React.FC = () => {
  const { setActiveModal } = useViewer();
  const { activeDocument: { content, name }, close, insert } = useInsertDialog();
  const [query, setQuery] = useState('');
  const style = useMemo(() => detectStyle(content, name), [content, name]);
  const references = useMemo(() => findReferences(content, name), [content, name]);
  const wanted = query.trim().toLowerCase();
  const shown = references.filter((ref) => `${ref.key} ${ref.text}`.toLowerCase().includes(wanted));

  return (
    <ModalDialog
      isOpen
      title="Insert citation"
      subtitle="Cites a reference that the document already lists"
      icon={<Bookmark className="w-4 h-4" />}
      onClose={close}
      footer={<Button variant="primary" icon={<Plus className="w-3.5 h-3.5" />} onClick={() => setActiveModal('reference-detail')}>New reference</Button>}
    >
      {references.length > 0 ? (
        <div className="space-y-3">
          <TextInput autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by author, title or year" aria-label="Search references" />
          <ul className="space-y-1">
            {shown.map((ref) => (
              <li key={ref.key}>
                <button
                  type="button"
                  onClick={() => insert(formatCitation(ref.key, style))}
                  className="w-full p-2.5 text-left rounded border border-neutral-200 dark:border-line hover:border-blue-500 focus-visible:border-blue-500 outline-none"
                >
                  <span className="flex items-baseline gap-2">
                    <span className="flex-1 truncate font-semibold text-neutral-900 dark:text-neutral-100">{ref.title ?? ref.text}</span>
                    <code className="shrink-0 text-2xs text-blue-700 dark:text-blue-300">{formatCitation(ref.key, style)}</code>
                  </span>
                  <span className="block mt-0.5 truncate text-muted">{[ref.authors, ref.year].filter(Boolean).join(', ')}</span>
                </button>
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p className="py-6 text-center text-muted">No reference matches “{query}”.</p>}
        </div>
      ) : (
        <p className="py-8 text-center text-muted">This document has no references yet. Add the first one with “New reference”.</p>
      )}
    </ModalDialog>
  );
};
