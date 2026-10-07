import React from 'react';

export function renderLatexTokens(line: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const tokenRegex = /(\\[a-zA-Z]+)|(%.*$)|(\$[^$]*\$)|(\{|\})|(\[[^\]]*\])/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={lastIndex} className="text-neutral-800 dark:text-neutral-200">{line.slice(lastIndex, match.index)}</span>);
    }
    const [full, command, comment, math, brace, bracket] = match;
    const key = match.index;
    if (command) parts.push(<span key={key} className="text-blue-600 dark:text-blue-400 font-semibold">{command}</span>);
    else if (comment) parts.push(<span key={key} className="text-neutral-400 dark:text-neutral-500 italic">{comment}</span>);
    else if (math) parts.push(<span key={key} className="text-emerald-600 dark:text-emerald-400 font-medium">{math}</span>);
    else if (brace) parts.push(<span key={key} className="text-amber-600 dark:text-amber-400 font-bold">{brace}</span>);
    else if (bracket) parts.push(<span key={key} className="text-purple-600 dark:text-purple-400">{bracket}</span>);
    lastIndex = match.index + full.length;
  }
  if (lastIndex < line.length) {
    parts.push(<span key={lastIndex} className="text-neutral-800 dark:text-neutral-200">{line.slice(lastIndex)}</span>);
  }
  return parts;
}

export const SyntaxOverlay = React.forwardRef<HTMLDivElement, { lines: string[]; fontSizeClass: string; wordWrap: boolean }>(
  ({ lines, fontSizeClass, wordWrap }, ref) => {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={`absolute inset-0 p-4 font-mono leading-6 pointer-events-none select-none overflow-hidden ${fontSizeClass} ${wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}`}
      >
        {lines.map((line, idx) => (
          <div key={idx} className="leading-6 min-h-[1.5rem]">
            {renderLatexTokens(line)}
          </div>
        ))}
      </div>
    );
  }
);
SyntaxOverlay.displayName = 'SyntaxOverlay';
