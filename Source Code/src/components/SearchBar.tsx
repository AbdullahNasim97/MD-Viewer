import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  X,
  Replace,
  CaseSensitive,
  WholeWord,
} from 'lucide-react';
import { useViewer } from '../context/ViewerContext';

export const SearchBar: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    searchQuery,
    setSearchQuery,
    activeDocument,
    updateActiveContent,
  } = useViewer();

  const inputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const [replaceQuery, setReplaceQuery] = useState('');
  const [showReplace, setShowReplace] = useState(false);
  const [matchCase, setMatchCase] = useState(false);
  const [matchWholeWord, setMatchWholeWord] = useState(false);
  const [matchCount, setMatchCount] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  // Build active search regex
  const getSearchRegex = (flags = 'g') => {
    if (!searchQuery.trim()) return null;
    let pattern = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (matchWholeWord) {
      pattern = `\\b${pattern}\\b`;
    }
    const finalFlags = matchCase ? flags : `${flags}i`;
    try {
      return new RegExp(pattern, finalFlags);
    } catch {
      return null;
    }
  };

  // Count occurrences across active document
  useEffect(() => {
    const regex = getSearchRegex('g');
    if (!regex) {
      setMatchCount(0);
      setCurrentIndex(0);
      return;
    }

    const docText = activeDocument?.content || '';
    const matches = docText.match(regex);
    setMatchCount(matches ? matches.length : 0);
    setCurrentIndex(matches && matches.length > 0 ? 1 : 0);
  }, [searchQuery, matchCase, matchWholeWord, activeDocument?.content]);

  const handleNext = () => {
    if (matchCount <= 0) return;
    setCurrentIndex((prev) => (prev % matchCount) + 1);
    findAndScroll(true);
  };

  const handlePrev = () => {
    if (matchCount <= 0) return;
    setCurrentIndex((prev) => (prev === 1 ? matchCount : prev - 1));
    findAndScroll(false);
  };

  const findAndScroll = (forward: boolean) => {
    if (typeof (window as any).find === 'function') {
      (window as any).find(searchQuery, matchCase, !forward, true, matchWholeWord, false, false);
    }
  };

  // Replace current match
  const handleReplaceCurrent = () => {
    if (!searchQuery) return;
    const regex = getSearchRegex('');
    if (!regex) return;

    const docText = activeDocument.content;
    const match = regex.exec(docText);
    if (!match) return;

    const start = match.index;
    const end = start + match[0].length;
    const newContent = docText.substring(0, start) + replaceQuery + docText.substring(end);
    updateActiveContent(newContent);
    handleNext();
  };

  // Replace all matches in document
  const handleReplaceAll = () => {
    const regex = getSearchRegex('g');
    if (!regex) return;

    const docText = activeDocument.content;
    const newContent = docText.replace(regex, replaceQuery);
    if (newContent !== docText) {
      updateActiveContent(newContent);
    }
  };

  if (!isSearchOpen) return null;

  return (
    <div className="fixed top-16 right-8 z-40 bg-white dark:bg-[#181b22] border border-gray-200 dark:border-[#2a3040] rounded-none shadow-2xl p-2.5 flex flex-col space-y-2 animate-scaleUp select-none text-xs">
      {/* Search Input Row */}
      <div className="flex items-center space-x-1.5">
        <button
          onClick={() => setShowReplace((prev) => !prev)}
          className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a35] transition-transform"
          title={showReplace ? 'Hide Replace' : 'Show Replace'}
        >
          {showReplace ? (
            <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 stroke-[1.75]" />
          )}
        </button>

        <div className="flex items-center bg-gray-50 dark:bg-[#12141a] border border-gray-200 dark:border-[#282e3c] rounded-none px-2 py-1 flex-1">
          <Search className="w-3.5 h-3.5 stroke-[1.75] text-gray-400 mr-1.5 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Find in document..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                if (e.shiftKey) handlePrev();
                else handleNext();
              } else if (e.key === 'Escape') {
                setIsSearchOpen(false);
              }
            }}
            className="w-48 sm:w-60 bg-transparent text-xs text-gray-800 dark:text-gray-100 outline-none"
          />

          {searchQuery && (
            <span className="text-[10px] text-gray-400 font-mono shrink-0 pl-1">
              {matchCount > 0 ? `${currentIndex}/${matchCount}` : '0'}
            </span>
          )}
        </div>

        {/* Options: Case Sensitive & Whole Word */}
        <div className="flex items-center space-x-0.5">
          <button
            onClick={() => setMatchCase((prev) => !prev)}
            className={`p-1 rounded-sm text-xs transition-colors ${
              matchCase
                ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold'
                : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#252a35]'
            }`}
            title="Match Case (Aa)"
          >
            <span className="font-mono text-[11px] font-bold px-0.5">Aa</span>
          </button>
          <button
            onClick={() => setMatchWholeWord((prev) => !prev)}
            className={`p-1 rounded-sm text-xs transition-colors ${
              matchWholeWord
                ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold'
                : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#252a35]'
            }`}
            title="Match Whole Word (\b)"
          >
            <WholeWord className="w-3.5 h-3.5 stroke-[1.75]" />
          </button>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center space-x-0.5 border-l border-gray-200 dark:border-[#282e3c] pl-1">
          <button
            onClick={handlePrev}
            disabled={matchCount === 0}
            className="p-1 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-30 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a35]"
            title="Previous Match (Shift+Enter)"
          >
            <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" />
          </button>
          <button
            onClick={handleNext}
            disabled={matchCount === 0}
            className="p-1 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-30 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a35]"
            title="Next Match (Enter)"
          >
            <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" />
          </button>
          <button
            onClick={() => setIsSearchOpen(false)}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a35]"
            title="Close Search (Esc)"
          >
            <X className="w-3.5 h-3.5 stroke-[1.75]" />
          </button>
        </div>
      </div>

      {/* Replace Input Row (Expandable) */}
      {showReplace && (
        <div className="flex items-center space-x-1.5 pl-6 pt-1 border-t border-gray-100 dark:border-[#242934] animate-in fade-in duration-100">
          <div className="flex items-center bg-gray-50 dark:bg-[#12141a] border border-gray-200 dark:border-[#282e3c] rounded-none px-2 py-1 flex-1">
            <Replace className="w-3.5 h-3.5 stroke-[1.75] text-gray-400 mr-1.5 shrink-0" />
            <input
              ref={replaceInputRef}
              type="text"
              placeholder="Replace with..."
              value={replaceQuery}
              onChange={(e) => setReplaceQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleReplaceCurrent();
                }
              }}
              className="w-48 sm:w-60 bg-transparent text-xs text-gray-800 dark:text-gray-100 outline-none"
            />
          </div>

          <button
            onClick={handleReplaceCurrent}
            disabled={matchCount === 0}
            className="px-2 py-1 text-[11px] font-medium rounded-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#252a35] disabled:opacity-30 transition-colors"
            title="Replace Next Occurrence"
          >
            Replace
          </button>
          <button
            onClick={handleReplaceAll}
            disabled={matchCount === 0}
            className="px-2 py-1 text-[11px] font-medium rounded-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#252a35] disabled:opacity-30 transition-colors"
            title="Replace All Occurrences"
          >
            All
          </button>
        </div>
      )}
    </div>
  );
};
