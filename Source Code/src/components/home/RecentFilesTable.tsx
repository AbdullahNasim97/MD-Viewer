import React from 'react';
import { FileText, FileCode, Trash2, Clock } from 'lucide-react';
import { RecentDocument } from '../../types';

export interface RecentFilesTableProps {
  recentDocuments: RecentDocument[];
  onOpenDocument: (doc: RecentDocument) => void;
  onRemoveFromRecent: (path: string) => void;
  onClearRecent: () => void;
  onOpenFile: () => void;
}

export const RecentFilesTable: React.FC<RecentFilesTableProps> = ({
  recentDocuments,
  onOpenDocument,
  onRemoveFromRecent,
  onClearRecent,
  onOpenFile,
}) => {
  if (!recentDocuments || recentDocuments.length === 0) {
    return (
      <div className="text-center py-10 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-lg text-muted text-xs select-none">
        <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
        <p>Files you open will be listed here.</p>
        <button onClick={onOpenFile} className="mt-2 font-medium text-blue-600 dark:text-blue-400 hover:underline">Open a file</button>
      </div>
    );
  }

  return (
    <div className="border border-neutral-200/80 dark:border-[#222732] rounded-lg overflow-hidden bg-white dark:bg-[#151821] select-none text-xs">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-neutral-200/80 dark:border-[#222732] bg-neutral-50/50 dark:bg-[#181b25]/50">
        <span className="font-semibold text-neutral-600 dark:text-neutral-400 text-[11px] uppercase tracking-wider">Document Name</span>
        <button onClick={onClearRecent} className="text-[11px] text-muted hover:text-rose-500 transition-colors">Clear History</button>
      </div>
      <div className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
        {recentDocuments.map((doc) => {
          const isTex = doc.name.endsWith('.tex') || doc.name.endsWith('.latex');
          return (
            <div key={doc.path} onClick={() => onOpenDocument(doc)} className="flex items-center justify-between px-3.5 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 cursor-pointer group transition-colors">
              <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                {isTex ? <FileCode className="w-4 h-4 text-purple-500 shrink-0" /> : <FileText className="w-4 h-4 text-blue-500 shrink-0" />}
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-neutral-900 dark:text-neutral-100 truncate">{doc.name}</div>
                  <div className="text-2xs text-muted truncate">{doc.path}</div>
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); onRemoveFromRecent(doc.path); }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-500 text-neutral-400 transition-opacity"
                title="Remove from recent"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
