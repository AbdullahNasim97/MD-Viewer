import React from 'react';
import { Search } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';

export const CommandPaletteTrigger: React.FC = () => {
  const { setActiveModal } = useViewer();

  return (
    <button
      onClick={() => setActiveModal('commandPalette')}
      className="no-drag flex items-center space-x-2 px-3 py-1 text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-100/80 dark:bg-[#161a22]/80 hover:bg-neutral-200/70 dark:hover:bg-[#202530] transition-colors border border-neutral-200/70 dark:border-neutral-800 rounded-md cursor-pointer group shrink-0"
      title="Open Command Palette (Ctrl+P)"
    >
      <Search className="w-3.5 h-3.5 text-neutral-400 group-hover:text-neutral-700 dark:group-hover:text-neutral-200 transition-colors" />
      <span className="hidden sm:inline text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
        Search commands or files...
      </span>
      <kbd className="hidden sm:inline px-1.5 py-0.5 text-[9px] font-mono bg-neutral-200/80 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 rounded border border-neutral-300/60 dark:border-neutral-700/60">
        Ctrl+P
      </kbd>
    </button>
  );
};
