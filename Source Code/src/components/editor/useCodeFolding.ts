import { useState, useMemo, useCallback } from 'react';

export interface FoldableBlock {
  start: number;
  end: number;
  name: string;
}

export const useCodeFolding = (lines: string[]) => {
  const [foldedStarts, setFoldedStarts] = useState<Set<number>>(new Set());

  // Detect matching \begin{env} ... \end{env} blocks
  const foldableBlocks = useMemo(() => {
    const blocks: FoldableBlock[] = [];
    const stack: { name: string; line: number }[] = [];

    lines.forEach((line, idx) => {
      const beginMatch = line.match(/\\begin\{([a-zA-Z*]+)\}/);
      if (beginMatch) {
        stack.push({ name: beginMatch[1], line: idx });
      }
      const endMatch = line.match(/\\end\{([a-zA-Z*]+)\}/);
      if (endMatch && stack.length > 0) {
        const top = stack[stack.length - 1];
        if (top.name === endMatch[1]) {
          stack.pop();
          blocks.push({ start: top.line, end: idx, name: top.name });
        }
      }
    });

    return blocks;
  }, [lines]);

  const toggleFold = useCallback((startLine: number) => {
    setFoldedStarts((prev) => {
      const next = new Set(prev);
      if (next.has(startLine)) next.delete(startLine);
      else next.add(startLine);
      return next;
    });
  }, []);

  return {
    foldableBlocks,
    foldedStarts,
    toggleFold,
  };
};
