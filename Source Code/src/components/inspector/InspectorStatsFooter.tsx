import React from 'react';
import { useViewer } from '../../context/ViewerContext';

export const InspectorStatsFooter: React.FC = () => {
  const { activeDocument } = useViewer();
  const text = activeDocument?.content || '';
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const chars = text.length;
  const readTimeMinutes = Math.max(1, Math.ceil(words / 200));

  return (
    <div className="h-7 border-t border-neutral-200/80 dark:border-[#222732] bg-neutral-50/70 dark:bg-[#151821]/70 px-3 flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400 select-none shrink-0">
      <span>{words.toLocaleString()} words</span>
      <span>•</span>
      <span>{chars.toLocaleString()} chars</span>
      <span>•</span>
      <span>~{readTimeMinutes} min read</span>
    </div>
  );
};
