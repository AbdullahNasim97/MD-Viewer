import React from 'react';

export interface EditorLineGutterProps {
  gutterRef: React.RefObject<HTMLDivElement>;
  lineCount: number;
  /** Measured heights of wrapped lines; empty when word wrap is off */
  lineHeights: number[];
  /** Font size and line height; must be identical to the textarea's */
  style: React.CSSProperties;
  lineHeight: number;
}

export const EditorLineGutter: React.FC<EditorLineGutterProps> = ({ gutterRef, lineCount, lineHeights, style, lineHeight }) => (
  <div
    ref={gutterRef}
    aria-hidden="true"
    style={style}
    className="no-print py-4 pl-3 pr-2 min-w-11 select-none text-right font-mono text-muted bg-neutral-50 dark:bg-surface border-r border-neutral-200 dark:border-line overflow-hidden shrink-0"
  >
    {Array.from({ length: lineCount }, (_, i) => (
      // A wrapped line is taller than one row; its number stays on the first row
      <div key={i} style={{ height: lineHeights[i] || lineHeight }} className="text-[11px]">
        {i + 1}
      </div>
    ))}
    {/* Slack so the gutter can always scroll as far as the textarea */}
    <div style={{ height: lineHeight }} />
  </div>
);
