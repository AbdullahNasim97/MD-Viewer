import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import { MessageSquare } from 'lucide-react';
import { useViewer } from '../context/ViewerContext';
import { CommentAnnotation } from '../types';
import { ErrorBoundary } from './common/ErrorBoundary';
import { remarkLuminaStructure } from '../utils/markdownStructure';
import { MARKDOWN_COMPONENTS, MarkdownRenderContext, MarkdownRenderContextValue } from './markdown/markdownComponents';

// Module-level so ReactMarkdown sees the same plugins and components on every render
const REMARK_PLUGINS = [remarkGfm, remarkMath, remarkLuminaStructure];
const REHYPE_PLUGINS = [rehypeRaw, [rehypeKatex, { throwOnError: false, strict: false }]] as NonNullable<
  React.ComponentProps<typeof ReactMarkdown>['rehypePlugins']
>;

const FONT_CLASSES = { sans: 'font-sans', serif: 'font-serif', mono: 'font-mono' };
const SIZE_CLASSES = { sm: 'text-xs sm:text-sm', md: 'text-sm sm:text-base', lg: 'text-base sm:text-lg', xl: 'text-lg sm:text-xl' };
const WIDTH_CLASSES = { narrow: 'max-w-2xl', standard: 'max-w-3xl', wide: 'max-w-5xl', full: 'max-w-none' };

interface SelectionBox {
  text: string;
  x: number;
  y: number;
}

export const MarkdownRenderer: React.FC<{ content?: string }> = ({ content }) => {
  const {
    activeDocument,
    setActiveHeadingId,
    setActiveCommentTarget,
    activeFileComments,
    settings,
    jumpToComment,
    openDocument,
    theme,
  } = useViewer();

  const docContent = typeof content === 'string' ? content : activeDocument?.content ?? '';
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectionBox, setSelectionBox] = useState<SelectionBox | null>(null);

  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const commentsByLine = useMemo(() => {
    const map = new Map<number, CommentAnnotation[]>();
    (activeFileComments ?? []).forEach((c) => {
      if (!c?.line) return;
      map.set(c.line, [...(map.get(c.line) ?? []), c]);
    });
    return map;
  }, [activeFileComments]);

  const onAddLineComment = useCallback(
    (line: number, selectedText?: string) => setActiveCommentTarget({ line, selectedText }),
    [setActiveCommentTarget]
  );

  const onOpenLinkedDocument = useCallback(
    async (path: string) => {
      const file = await window.electronAPI?.readFile(path);
      if (file?.success) openDocument({ name: file.name, path: file.path, content: file.content });
    },
    [openDocument]
  );

  const renderContext = useMemo<MarkdownRenderContextValue>(
    () => ({
      isDark,
      documentPath: activeDocument?.path,
      commentsByLine,
      onAddLineComment,
      onJumpToComment: jumpToComment,
      onOpenLinkedDocument,
    }),
    [isDark, activeDocument?.path, commentsByLine, onAddLineComment, jumpToComment, onOpenLinkedDocument]
  );

  // Parse only when the text changes, not on every context update (scroll spy, comments, ...)
  const renderedMarkdown = useMemo(
    () => (
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} rehypePlugins={REHYPE_PLUGINS} components={MARKDOWN_COMPONENTS}>
        {docContent}
      </ReactMarkdown>
    ),
    [docContent]
  );

  // Scroll spy: highlight the outline entry for the heading currently in view
  useEffect(() => {
    const headings = containerRef.current?.querySelectorAll('h1, h2, h3, h4, h5, h6');
    if (!headings?.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) setActiveHeadingId(entry.target.id);
        });
      },
      { root: null, rootMargin: '0px 0px -70% 0px', threshold: 0.1 }
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [renderedMarkdown, setActiveHeadingId]);

  // The floating "Add Note" button is positioned in viewport space, so drop it on any scroll
  useEffect(() => {
    if (!selectionBox) return;
    const dismiss = () => setSelectionBox(null);
    window.addEventListener('scroll', dismiss, true);
    return () => window.removeEventListener('scroll', dismiss, true);
  }, [selectionBox]);

  const handleMouseUp = () => {
    const selection = window.getSelection();
    const text = selection && !selection.isCollapsed ? selection.toString().trim() : '';
    if (!selection || text.length < 2) {
      setSelectionBox(null);
      return;
    }
    const rect = selection.getRangeAt(0).getBoundingClientRect();
    setSelectionBox({ text, x: rect.left + rect.width / 2, y: rect.top - 10 });
  };

  const fontClass = FONT_CLASSES[settings.fontFamily] ?? FONT_CLASSES.sans;
  const sizeClass = SIZE_CLASSES[settings.fontSize] ?? SIZE_CLASSES.md;
  const widthClass = WIDTH_CLASSES[settings.contentWidth] ?? WIDTH_CLASSES.standard;

  return (
    <div
      ref={containerRef}
      onMouseUp={handleMouseUp}
      className={`relative w-full select-text ${fontClass} ${sizeClass}`}
    >
      {selectionBox && (
        <div
          style={{ left: `${selectionBox.x}px`, top: `${selectionBox.y}px`, transform: 'translate(-50%, -100%)' }}
          className="fixed z-50 animate-fadeIn no-print"
        >
          <button
            // Keep the selection alive: without this, mousedown clears it and the
            // container's mouseup handler removes this button before the click lands
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setActiveCommentTarget({ selectedText: selectionBox.text });
              setSelectionBox(null);
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg text-xs font-medium cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Add Note to Selection</span>
          </button>
        </div>
      )}

      <div className={`mx-auto w-full ${widthClass} markdown-body print:!max-w-none`}>
        <ErrorBoundary fallbackTitle="Markdown Render Notice" resetKey={docContent}>
          <MarkdownRenderContext.Provider value={renderContext}>{renderedMarkdown}</MarkdownRenderContext.Provider>
        </ErrorBoundary>
      </div>
    </div>
  );
};
