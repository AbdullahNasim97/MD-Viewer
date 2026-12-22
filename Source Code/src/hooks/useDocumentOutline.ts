import { useState, useMemo, useCallback } from 'react';
import { findCommandArg } from '../latex/inline/braces';
import { OutlineItem } from '../types';
import { extractMarkdownHeadings } from '../utils/markdownStructure';
import { latexHeadingId, latexTitleText } from '../utils/slug';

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
  // In a book or thesis, sections sit below the chapters
  const offset = /^\s*\\chapter\b/m.test(content) ? 1 : 0;
  content.split('\n').forEach((line, index) => {
    const command = line.match(/^\s*\\(part|chapter|section|subsection|subsubsection|paragraph)\*?(?=\s*[[{])/);
    const title = command && findCommandArg(line, command[1]);
    if (!command || !title) return;
    items.push({
      id: latexHeadingId(index + 1),
      level: LATEX_LEVELS[command[1]] + (/part|chapter/.test(command[1]) ? 0 : offset),
      text: latexTitleText(title),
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
