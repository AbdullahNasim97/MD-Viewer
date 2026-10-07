import React from 'react';
import { FoldableBlock } from './useCodeFolding';

export interface EditorLineGutterProps {
  gutterRef: React.RefObject<HTMLDivElement>;
  lines: string[];
  lineHeights: number[];
  foldableBlocks: FoldableBlock[];
  foldedStarts: Set<number>;
  toggleFold: (lineIndex: number) => void;
  fontSizeClass: string;
}

export const EditorLineGutter: React.FC<EditorLineGutterProps> = ({
  gutterRef,
  lines,
  lineHeights,
  foldableBlocks,
  foldedStarts,
  toggleFold,
  fontSizeClass,
}) => {
  return (
    <div
      ref={gutterRef}
      aria-hidden="true"
      className={`no-print py-4 pl-3 pr-2 select-none text-right font-mono text-neutral-400 dark:text-neutral-600 bg-neutral-50/50 dark:bg-[#101216]/50 border-r border-neutral-200/80 dark:border-[#1e222c] overflow-hidden pointer-events-auto shrink-0 ${fontSizeClass}`}
    >
      {lines.map((_, i) => {
        const h = lineHeights[i] || 24;
        const foldBlock = foldableBlocks.find((b) => b.start === i);
        return (
          <div key={i} style={{ height: `${h}px` }} className="flex items-center justify-end space-x-1">
            {foldBlock && (
              <button
                type="button"
                onClick={() => toggleFold(i)}
                className="text-[9px] text-neutral-400 hover:text-blue-500 transition-colors cursor-pointer"
                title={foldedStarts.has(i) ? `Unfold ${foldBlock.name}` : `Fold ${foldBlock.name}`}
              >
                {foldedStarts.has(i) ? '▶' : '▼'}
              </button>
            )}
            <span className="leading-6 h-6 text-[11px]">{i + 1}</span>
          </div>
        );
      })}
      {/* Slack so the gutter can always scroll as far as the textarea */}
      <div className="h-6" />
    </div>
  );
};
