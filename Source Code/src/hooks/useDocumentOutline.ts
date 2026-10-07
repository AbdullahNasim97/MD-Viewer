import { useState, useMemo, useCallback } from 'react';
import { OutlineItem } from '../types';
import { extractMarkdownHeadings, latexHeadingId, latexTitleText } from '../utils/markdownStructure';

const LATEX_LEVELS: Record<string, number> = {
  part: 1,
  chapter: 1,
  section: 1,
  subsection: 2,
  subsubsection: 3,
  paragraph: 4,
};

function extractLatexHeadings(content: string): OutlineItem[] {
  const items: OutlineItem[] = [];
  content.split('\n').forEach((line, index) => {
    const match = line.match(/^\s*\\(part|chapter|section|subsection|subsubsection|paragraph)\*?\{([^}]+)\}/);
    if (!match) return;
    items.push({
      id: latexHeadingId(match[2], `sec-${index + 1}`),
      level: LATEX_LEVELS[match[1]],
      text: latexTitleText(match[2]),
      line: index + 1,
    });
  });
  return items;
}

export function useDocumentOutline(content: string = '', isLatex = false) {
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');

  // Markdown headings come from the same parser and slugger as the preview,
  // so every outline ID matches a rendered heading ID
  const outline = useMemo<OutlineItem[]>(() => {
    if (!content) return [];
    return isLatex ? extractLatexHeadings(content) : extractMarkdownHeadings(content);
  }, [content, isLatex]);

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
