import React from 'react';
import { Columns, Moon, Sun, SunMoon } from 'lucide-react';
import type { ViewerSettings } from '../../types';

export type PaperTheme = NonNullable<ViewerSettings['latexPaperTheme']>;

const PAPERS = [['auto', 'Page follows the app theme', SunMoon], ['light', 'Light page', Sun], ['dark', 'Dark page', Moon]] as const;
const ACTIVE = 'bg-neutral-200 dark:bg-hover text-neutral-900 dark:text-neutral-100';
const IDLE = 'hover:bg-neutral-100 dark:hover:bg-hover';

interface LatexPreviewBarProps {
  zoom: number;
  summary: string;
  isTwoColumn?: boolean;
  onToggleColumns: () => void;
  paper: PaperTheme;
  onPaperChange: (paper: PaperTheme) => void;
}

export const LatexPreviewBar: React.FC<LatexPreviewBarProps> = ({ zoom, summary, isTwoColumn, onToggleColumns, paper, onPaperChange }) => (
  // The page is zoomed; the controls keep their size
  <div style={{ zoom: 100 / zoom }} className="no-print flex items-center gap-2 mb-3 text-2xs font-sans text-muted select-none">
    <span className="flex-1">{summary}</span>
    {isTwoColumn !== undefined && (
      <button
        type="button"
        aria-pressed={isTwoColumn}
        onClick={onToggleColumns}
        title="Show the text in two columns"
        className={`flex items-center gap-1.5 px-2 py-1 rounded border border-neutral-300 dark:border-line ${isTwoColumn ? ACTIVE : IDLE}`}
      >
        <Columns className="w-3.5 h-3.5" /> Two columns
      </button>
    )}
    <div role="group" aria-label="Page colour" className="flex rounded border border-neutral-300 dark:border-line overflow-hidden">
      {PAPERS.map(([id, label, Icon]) => (
        <button key={id} type="button" title={label} aria-label={label} aria-pressed={paper === id} onClick={() => onPaperChange(id)} className={`px-2 py-1 ${paper === id ? ACTIVE : IDLE}`}>
          <Icon className="w-3.5 h-3.5" />
        </button>
      ))}
    </div>
  </div>
);
