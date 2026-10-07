import React from 'react';
import { Home, BookOpen, FolderOpen, Clock, ArrowLeft, X } from 'lucide-react';
import { HomeTab } from '../../hooks/useHomeHub';

export interface HomeSidebarProps {
  activeTab: HomeTab;
  onTabChange: (tab: HomeTab) => void;
  onBackOrExit: () => void;
  hasOpenTabs: boolean;
}

export const HomeSidebar: React.FC<HomeSidebarProps> = ({
  activeTab,
  onTabChange,
  onBackOrExit,
  hasOpenTabs,
}) => {
  return (
    <aside className="w-56 bg-white dark:bg-[#151821] border-r border-neutral-200/80 dark:border-[#222732] flex flex-col justify-between p-3 shrink-0 select-none">
      <div>
        <div className="pb-3 border-b border-neutral-200/80 dark:border-[#222732] mb-3">
          <button
            onClick={onBackOrExit}
            className="w-full flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-medium bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 transition-colors"
          >
            {hasOpenTabs ? (
              <>
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Editor (Esc)</span>
              </>
            ) : (
              <>
                <X className="w-3.5 h-3.5 text-rose-500" />
                <span>Exit Lumina</span>
              </>
            )}
          </button>
        </div>

        <nav className="space-y-0.5 text-xs">
          <button
            onClick={() => onTabChange('home')}
            className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded text-left transition-colors ${
              activeTab === 'home'
                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>

          <button
            onClick={() => onTabChange('templates')}
            className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded text-left transition-colors ${
              activeTab === 'templates'
                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Templates</span>
          </button>

          <button
            onClick={() => onTabChange('recent')}
            className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded text-left transition-colors ${
              activeTab === 'recent'
                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Recent Files</span>
          </button>
        </nav>
      </div>
    </aside>
  );
};
