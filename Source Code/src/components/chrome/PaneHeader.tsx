import React from 'react';

/** Names a pane and holds the controls that act on it alone */
export const PaneHeader: React.FC<{ title: string; detail?: React.ReactNode; children?: React.ReactNode }> = ({ title, detail, children }) => (
  <div className="no-print h-7 shrink-0 flex items-center gap-2 px-3 bg-chrome border-b border-edge select-none overflow-hidden">
    <span className="text-xs font-semibold text-ink">{title}</span>
    {detail && <span className="text-2xs text-muted truncate">{detail}</span>}
    <div className="ml-auto min-w-0 flex items-center gap-1 overflow-x-auto scrollbar-none">{children}</div>
  </div>
);
