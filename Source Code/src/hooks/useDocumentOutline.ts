import { useState, useMemo, useCallback } from 'react';
import { OutlineItem } from '../types';

export function useDocumentOutline(content: string = '') {
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');

  // Extract Outline from Markdown and LaTeX
  const outline = useMemo<OutlineItem[]>(() => {
    if (!content) return [];
    const lines = content.split('\n');
    const items: OutlineItem[] = [];

    lines.forEach((line, index) => {
      // 1. Markdown Heading (# Heading)
      const mdMatch = line.match(/^(#{1,6})\s+(.+)$/);
      if (mdMatch) {
        const level = mdMatch[1].length;
        const rawText = mdMatch[2].trim();
        const cleanText = rawText
          .replace(/\s*#+\s*$/, '')
          .replace(/[*_`~\[\]]/g, '')
          .trim();
        const slug = (cleanText || rawText)
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-');

        items.push({
          id: slug || `heading-${index + 1}`,
          level,
          text: cleanText || rawText,
          line: index + 1,
        });
        return;
      }

      // 2. LaTeX Section Heading (\section{Title}, \subsection{Title}, etc.)
      const texMatch = line.match(/^\s*\\(part|chapter|section|subsection|subsubsection|paragraph)\*?\{([^}]+)\}/);
      if (texMatch) {
        const cmd = texMatch[1];
        let level = 1;
        if (cmd === 'part' || cmd === 'chapter' || cmd === 'section') level = 1;
        else if (cmd === 'subsection') level = 2;
        else if (cmd === 'subsubsection') level = 3;
        else if (cmd === 'paragraph') level = 4;

        const rawText = texMatch[2].trim();
        const cleanText = rawText.replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, '').trim();
        const slug = (cleanText || rawText)
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-');

        items.push({
          id: slug || `sec-${index + 1}`,
          level,
          text: cleanText || rawText,
          line: index + 1,
        });
      }
    });

    return items;
  }, [content]);

  const scrollToHeading = useCallback((headingId: string) => {
    setActiveHeadingId(headingId);
    const element = document.getElementById(headingId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      element.classList.remove('target-highlight');
      void element.offsetWidth;
      element.classList.add('target-highlight');
    }
  }, []);

  return {
    outline,
    activeHeadingId,
    setActiveHeadingId,
    scrollToHeading,
  };
}
