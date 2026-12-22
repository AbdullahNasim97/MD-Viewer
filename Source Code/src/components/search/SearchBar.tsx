import React, { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, WholeWord, X } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { useDocumentSearch } from '../../hooks/useDocumentSearch';
import { IconButton } from '../ui/IconButton';

const FIELD =
  'w-56 px-2 py-1 rounded bg-neutral-50 dark:bg-surface border border-neutral-200 dark:border-line text-neutral-900 dark:text-neutral-100 placeholder:text-muted outline-none focus:border-blue-500';
const REPLACE_BUTTON = 'px-2 py-1 rounded font-medium hover:bg-neutral-100 dark:hover:bg-hover disabled:opacity-40';

export const SearchBar: React.FC = () => {
  const { setIsSearchOpen, searchQuery, setSearchQuery, isReplaceOpen, setIsReplaceOpen } = useViewer();
  const search = useDocumentSearch();
  const [replacement, setReplacement] = useState('');
  const hasMatches = search.count > 0;

  const handleKeyDown = (e: React.KeyboardEvent, onEnter: () => void) => {
    if (e.key === 'Escape') setIsSearchOpen(false);
    else if (e.key === 'Enter') onEnter();
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="no-print fixed top-14 right-6 z-40 p-2 space-y-1.5 rounded-md bg-white dark:bg-raised border border-neutral-200 dark:border-line shadow-xl text-xs select-none">
      <div className="flex items-center gap-1">
        <IconButton
          size="xs"
          icon={isReplaceOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          onClick={() => setIsReplaceOpen(!isReplaceOpen)}
          tooltip={isReplaceOpen ? 'Hide replace' : 'Show replace (Ctrl+H)'}
        />
        <input
          autoFocus
          type="text"
          placeholder="Find"
          aria-label="Find"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={(e) => e.target.select()}
          onKeyDown={(e) => handleKeyDown(e, e.shiftKey ? search.previous : search.next)}
          className={FIELD}
        />
        <span className="w-14 text-center text-2xs text-muted font-mono">{searchQuery ? `${search.position}/${search.count}` : ''}</span>
        <IconButton size="xs" isActive={search.matchCase} icon={<span className="font-mono text-2xs font-bold">Aa</span>} onClick={() => search.setMatchCase((v) => !v)} tooltip="Match case" />
        <IconButton size="xs" isActive={search.wholeWord} icon={<WholeWord className="w-3.5 h-3.5" />} onClick={() => search.setWholeWord((v) => !v)} tooltip="Match whole word" />
        <IconButton size="xs" disabled={!hasMatches} icon={<ArrowUp className="w-3.5 h-3.5" />} onClick={search.previous} tooltip="Previous match (Shift+Enter)" />
        <IconButton size="xs" disabled={!hasMatches} icon={<ArrowDown className="w-3.5 h-3.5" />} onClick={search.next} tooltip="Next match (Enter)" />
        <IconButton size="xs" icon={<X className="w-3.5 h-3.5" />} onClick={() => setIsSearchOpen(false)} tooltip="Close (Esc)" />
      </div>

      {isReplaceOpen && (
        <div className="flex items-center gap-1 pl-7">
          <input
            type="text"
            placeholder="Replace"
            aria-label="Replace"
            value={replacement}
            onChange={(e) => setReplacement(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, () => search.replaceCurrent(replacement))}
            className={FIELD}
          />
          <button onClick={() => search.replaceCurrent(replacement)} disabled={!hasMatches} className={REPLACE_BUTTON}>Replace</button>
          <button onClick={() => search.replaceAll(replacement)} disabled={!hasMatches} className={REPLACE_BUTTON}>Replace all</button>
        </div>
      )}
    </div>
  );
};
