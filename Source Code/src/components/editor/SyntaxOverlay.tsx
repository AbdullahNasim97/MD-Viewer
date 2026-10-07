import React from 'react';

export function renderLatexTokens(line: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  // `\\[^a-zA-Z]` keeps escapes like \% from being read as a comment start
  const tokenRegex = /(\\[a-zA-Z]+|\\[^a-zA-Z])|(%.*$)|(\$[^$]*\$)|(\{|\})|(\[[^\]]*\])/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={lastIndex} className="text-neutral-800 dark:text-neutral-200">{line.slice(lastIndex, match.index)}</span>);
    }
    const [full, command, comment, math, brace, bracket] = match;
    const key = match.index;
    // Colour only: bold/italic glyph widths can drift from the transparent textarea text
    if (command) parts.push(<span key={key} className="text-blue-600 dark:text-blue-400">{command}</span>);
    else if (comment) parts.push(<span key={key} className="text-neutral-400 dark:text-neutral-500">{comment}</span>);
    else if (math) parts.push(<span key={key} className="text-emerald-600 dark:text-emerald-400">{math}</span>);
    else if (brace) parts.push(<span key={key} className="text-amber-600 dark:text-amber-400">{brace}</span>);
    else if (bracket) parts.push(<span key={key} className="text-purple-600 dark:text-purple-400">{bracket}</span>);
    lastIndex = match.index + full.length;
  }
  if (lastIndex < line.length) {
    parts.push(<span key={lastIndex} className="text-neutral-800 dark:text-neutral-200">{line.slice(lastIndex)}</span>);
  }
  return parts;
}

// Memoized so typing re-tokenizes only the line that changed
const OverlayLine = React.memo<{ line: string; minHeight: number }>(({ line, minHeight }) => (
  <div style={{ minHeight }}>{renderLatexTokens(line)}</div>
));
OverlayLine.displayName = 'OverlayLine';

interface SyntaxOverlayProps {
  lines: string[];
  /** Font size and line height; must be identical to the textarea's */
  style: React.CSSProperties;
  lineHeight: number;
  wordWrap: boolean;
}

export const SyntaxOverlay = React.forwardRef<HTMLDivElement, SyntaxOverlayProps>(
  ({ lines, style, lineHeight, wordWrap }, ref) => {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        style={style}
        className={`absolute inset-0 p-4 font-mono pointer-events-none select-none overflow-hidden [scrollbar-gutter:stable] ${wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}`}
      >
        {lines.map((line, idx) => (
          <OverlayLine key={idx} line={line} minHeight={lineHeight} />
        ))}
        {/* Slack so the overlay can always scroll as far as the textarea */}
        <div style={{ height: lineHeight }} />
      </div>
    );
  }
);
SyntaxOverlay.displayName = 'SyntaxOverlay';
