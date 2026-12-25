import React from 'react';

const PAGE_LINES = ['w-full', 'w-full', 'w-11/12', 'w-3/5'];
const TREE_ROWS = ['w-3/5', 'w-4/5', 'w-1/2', 'w-2/3', 'w-3/4', 'w-2/5'];

/** Stands in for a rendered page. data-preview-loading lets exports wait for the real one. */
export const PageSkeleton: React.FC = () => (
  <div
    data-preview-loading
    role="status"
    aria-label="Loading document"
    className="w-[816px] min-h-[1056px] px-[88px] py-[72px] shadow-page bg-white dark:bg-surface"
  >
    <div className="skeleton h-8 w-1/2 mb-10" />
    {[0, 1, 2, 3].map((paragraph) => (
      <div key={paragraph} className="mb-9 space-y-3">
        {PAGE_LINES.map((width, i) => (
          <div key={i} className={`skeleton h-3.5 ${width}`} />
        ))}
      </div>
    ))}
  </div>
);

export const TreeSkeleton: React.FC = () => (
  <div role="status" aria-label="Reading folder" className="p-3 space-y-3">
    {TREE_ROWS.map((width, i) => (
      <div key={i} className="flex items-center gap-2">
        <div className="skeleton h-3.5 w-3.5 shrink-0" />
        <div className={`skeleton h-3 ${width}`} />
      </div>
    ))}
  </div>
);

export const DiagramSkeleton: React.FC = () => (
  <div role="status" aria-label="Drawing diagram" className="my-4 p-4 flex items-center justify-center">
    <div className="skeleton h-10 w-28" />
    <div className="skeleton h-0.5 w-12" />
    <div className="skeleton h-10 w-28" />
  </div>
);
