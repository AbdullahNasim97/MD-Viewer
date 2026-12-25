import React from 'react';
import { Loader2 } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';

/** Names the work in progress, where its result will be announced */
export const BusyIndicator: React.FC = () => {
  const { busyLabel } = useViewer();
  if (!busyLabel) return null;
  return (
    <div className="no-print fixed bottom-10 inset-x-0 z-[61] flex justify-center pointer-events-none">
      <div
        role="status"
        className="appear-late flex items-center gap-2.5 px-4 py-2.5 rounded-md shadow-xl text-xs bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        {busyLabel}
      </div>
    </div>
  );
};
