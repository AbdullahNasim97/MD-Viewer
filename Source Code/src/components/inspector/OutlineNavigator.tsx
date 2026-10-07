import React from 'react';
import { Search, Hash } from 'lucide-react';
import { useOutlineNavigator } from '../../hooks/useOutlineNavigator';

export const OutlineNavigator: React.FC = () => {
  const { filterText, setFilterText, filteredOutline, activeHeadingId, handleHeadingClick, totalHeadings } =
    useOutlineNavigator();

  return (
    <div className="flex-1 flex flex-col overflow-hidden p-2 text-xs">
      <div className="relative mb-2">
        <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Filter headings..."
          className="w-full pl-8 pr-2.5 py-1 text-xs bg-neutral-100 dark:bg-[#141720] border border-neutral-200 dark:border-neutral-800 rounded outline-none text-neutral-800 dark:text-neutral-200 placeholder-neutral-400"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-0.5 pr-1">
        {filteredOutline.length === 0 ? (
          <div className="text-center py-8 text-neutral-400">
            {totalHeadings === 0 ? 'No headings in document' : 'No matching headings'}
          </div>
        ) : (
          filteredOutline.map((item) => {
            const indentClass =
              item.level === 1
                ? 'pl-2 font-semibold'
                : item.level === 2
                ? 'pl-4'
                : item.level === 3
                ? 'pl-6'
                : 'pl-8 text-neutral-500';

            const isActive = item.id === activeHeadingId;

            return (
              <button
                key={item.id}
                onClick={() => handleHeadingClick(item.id)}
                className={`w-full text-left py-1 pr-2 rounded flex items-center space-x-1.5 transition-colors cursor-pointer ${indentClass} ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold'
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-[#1a1e27]'
                }`}
              >
                <Hash className="w-3 h-3 text-neutral-400 shrink-0 opacity-60" />
                <span className="truncate">{item.text}</span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
