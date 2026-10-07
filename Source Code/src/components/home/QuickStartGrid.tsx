import React from 'react';
import { PlusCircle, FolderOpen, FolderTree } from 'lucide-react';

export interface QuickStartGridProps {
  onNewDoc: () => void;
  onOpenFile: () => void;
  onOpenFolder: () => void;
}

export const QuickStartGrid: React.FC<QuickStartGridProps> = ({
  onNewDoc,
  onOpenFile,
  onOpenFolder,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 select-none">
      <button
        onClick={onNewDoc}
        className="p-4 rounded-lg border border-neutral-200/80 dark:border-[#222732] bg-white dark:bg-[#151821] hover:border-blue-500/50 hover:bg-blue-50/20 dark:hover:bg-blue-950/20 transition-all text-left group cursor-pointer"
      >
        <div className="w-8 h-8 rounded-md bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-3 group-hover:scale-105 transition-transform">
          <PlusCircle className="w-4 h-4 stroke-[2]" />
        </div>
        <div className="font-semibold text-xs text-neutral-900 dark:text-neutral-100 mb-0.5">New Document</div>
        <div className="text-[11px] text-neutral-500 dark:text-neutral-400">Blank Markdown / LaTeX buffer</div>
      </button>

      <button
        onClick={onOpenFile}
        className="p-4 rounded-lg border border-neutral-200/80 dark:border-[#222732] bg-white dark:bg-[#151821] hover:border-neutral-300 dark:hover:border-neutral-700 transition-all text-left group cursor-pointer"
      >
        <div className="w-8 h-8 rounded-md bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-300 mb-3 group-hover:scale-105 transition-transform">
          <FolderOpen className="w-4 h-4 stroke-[1.75]" />
        </div>
        <div className="font-semibold text-xs text-neutral-900 dark:text-neutral-100 mb-0.5">Open File</div>
        <div className="text-[11px] text-neutral-500 dark:text-neutral-400">Browse .md or .tex documents</div>
      </button>

      <button
        onClick={onOpenFolder}
        className="p-4 rounded-lg border border-neutral-200/80 dark:border-[#222732] bg-white dark:bg-[#151821] hover:border-amber-500/50 hover:bg-amber-50/20 dark:hover:bg-amber-950/20 transition-all text-left group cursor-pointer"
      >
        <div className="w-8 h-8 rounded-md bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-3 group-hover:scale-105 transition-transform">
          <FolderTree className="w-4 h-4 stroke-[1.75]" />
        </div>
        <div className="font-semibold text-xs text-neutral-900 dark:text-neutral-100 mb-0.5">Open Folder</div>
        <div className="text-[11px] text-neutral-500 dark:text-neutral-400">Open project workspace directory</div>
      </button>
    </div>
  );
};
