import React from 'react';
import { X } from 'lucide-react';
import { RecentDocument } from '../../types';

export interface RecentFilesTableProps {
  recentDocuments: RecentDocument[];
  onOpenDocument: (doc: RecentDocument) => void;
  onRemoveFromRecent: (path: string) => void;
  onClearRecent: () => void;
}

const folderOf = (path: string) => path.replace(/[/\\][^/\\]*$/, '');

export const RecentFilesTable: React.FC<RecentFilesTableProps> = ({ recentDocuments, onOpenDocument, onRemoveFromRecent, onClearRecent }) => (
  <section aria-labelledby="recent-heading">
    <div className="flex items-baseline justify-between pb-1.5 border-b border-ink">
      <h2 id="recent-heading" className="font-serif text-lg font-bold">Recent documents</h2>
      {recentDocuments.length > 0 && (
        <button onClick={onClearRecent} className="text-2xs text-muted hover:text-ink underline">Clear list</button>
      )}
    </div>

    {recentDocuments.length === 0 && <p className="py-3 text-xs text-muted">Documents you open or save are listed here.</p>}

    {recentDocuments.map((doc) => (
      <div key={doc.path} className="group flex items-center gap-3 border-b border-edge hover:bg-accent/5">
        <button onClick={() => onOpenDocument(doc)} title={doc.path} className="flex-1 min-w-0 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_6rem] gap-3 py-1.5 text-left text-xs">
          <span className="font-semibold truncate">{doc.name}</span>
          <span className="text-muted truncate">{folderOf(doc.path)}</span>
          <span className="text-muted text-right tabular-nums">{new Date(doc.lastOpened).toLocaleDateString()}</span>
        </button>
        <button
          onClick={() => onRemoveFromRecent(doc.path)}
          title="Remove from list"
          aria-label={`Remove ${doc.name} from list`}
          className="shrink-0 p-1 text-muted hover:text-ink opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    ))}
  </section>
);
