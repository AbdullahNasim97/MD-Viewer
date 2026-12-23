import React from 'react';
import { useOutlineNavigator } from '../../hooks/useOutlineNavigator';

/** Indent by depth; the typeface carries the rank, as in a printed table of contents */
const LEVELS = ['pl-3 font-semibold', 'pl-6', 'pl-9 text-muted', 'pl-12 text-muted italic'];

export const OutlineNavigator: React.FC = () => {
  const { filterText, setFilterText, filteredOutline, activeHeadingId, handleHeadingClick, totalHeadings } =
    useOutlineNavigator();

  return (
    <div className="flex-1 flex flex-col overflow-hidden text-xs">
      {totalHeadings > 8 && (
        <input
          type="text"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          aria-label="Filter headings"
          placeholder="Filter headings"
          className="m-2 px-2 py-1 bg-panel border border-edge rounded-xs outline-none text-ink placeholder:text-muted focus:border-accent"
        />
      )}

      <div className="flex-1 overflow-y-auto py-1 font-serif text-[13px]">
        {filteredOutline.length === 0 ? (
          <p className="px-3 py-4 text-muted">{totalHeadings === 0 ? 'Headings in the document appear here.' : 'No matching headings.'}</p>
        ) : (
          filteredOutline.map((item) => (
            <button
              key={item.id}
              onClick={() => handleHeadingClick(item.id)}
              title={item.text}
              className={`w-full text-left pr-2 py-1 border-l-2 truncate block transition-colors ${LEVELS[Math.min(item.level, 4) - 1]} ${
                item.id === activeHeadingId ? 'border-accent bg-accent/10 !text-ink' : 'border-transparent text-ink hover:bg-edge/50'
              }`}
            >
              {item.text}
            </button>
          ))
        )}
      </div>
    </div>
  );
};
