import React, { useMemo } from 'react';
import { FoldableBlock } from './useCodeFolding';

export interface EditorLineGutterProps {
  gutterRef: React.RefObject<HTMLDivElement>;
  lines: string[];
  /** Measured heights of wrapped lines; empty when word wrap is off */
  lineHeights: number[];
  foldableBlocks: FoldableBlock[];
  foldedStarts: Set<number>;
  toggleFold: (lineIndex: number) => void;
  /** Font size and line height; must be identical to the textarea's */
  style: React.CSSProperties;
  lineHeight: number;
}

export const EditorLineGutter: React.FC<EditorLineGutterProps> = ({
  gutterRef,
  lines,
  lineHeights,
  foldableBlocks,
  foldedStarts,
  toggleFold,
  style,
  lineHeight,
}) => {
  const blocksByStart = useMemo(() => new Map(foldableBlocks.map((b) => [b.start, b])), [foldableBlocks]);

  return (
    <div
      ref={gutterRef}
      aria-hidden="true"
      style={style}
      className="no-print py-4 pl-3 pr-2 select-none text-right font-mono text-neutral-400 dark:text-neutral-600 bg-neutral-50/50 dark:bg-[#101216]/50 border-r border-neutral-200/80 dark:border-[#1e222c] overflow-hidden pointer-events-auto shrink-0"
    >
      {lines.map((_, i) => {
        const foldBlock = blocksByStart.get(i);
        return (
          // A wrapped line is taller than one row; its number stays on the first row
          <div key={i} style={{ height: lineHeights[i] || lineHeight }} className="flex items-start justify-end space-x-1">
            {foldBlock && (
              <button
                type="button"
                onClick={() => toggleFold(i)}
                style={{ height: lineHeight }}
                className="text-[9px] text-neutral-400 hover:text-blue-500 transition-colors cursor-pointer"
                title={foldedStarts.has(i) ? `Unfold ${foldBlock.name}` : `Fold ${foldBlock.name}`}
              >
                {foldedStarts.has(i) ? '▶' : '▼'}
              </button>
            )}
            <span style={{ height: lineHeight }} className="text-[11px]">{i + 1}</span>
          </div>
        );
      })}
      {/* Slack so the gutter can always scroll as far as the textarea */}
      <div style={{ height: lineHeight }} />
    </div>
  );
};
