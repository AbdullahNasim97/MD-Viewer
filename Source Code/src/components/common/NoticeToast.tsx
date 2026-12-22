import React from 'react';
import { X } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';

export const NoticeToast: React.FC = () => {
  const { notice, dismissNotice } = useViewer();
  if (!notice) return null;
  return (
    <div
      role="status"
      className="no-print fixed bottom-10 left-1/2 -translate-x-1/2 z-[60] max-w-lg flex items-start gap-3 px-4 py-2.5 rounded-md shadow-xl text-xs bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
    >
      <span className="break-words min-w-0">{notice}</span>
      <button onClick={dismissNotice} aria-label="Dismiss" className="shrink-0 opacity-70 hover:opacity-100">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
