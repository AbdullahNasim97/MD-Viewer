import React, { useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { useViewer } from '../../context/ViewerContext';
import { useScrollSpy } from '../../hooks/useScrollSpy';
import { CommentAnnotation } from '../../types';
import { remarkLuminaStructure } from '../../utils/markdownStructure';
import { rehypeSanitizeRaw } from '../../utils/rehypeSanitizeRaw';
import { isSafeUrl } from '../../utils/safeUrl';
import { isDarkTheme } from '../../utils/theme';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { MARKDOWN_COMPONENTS } from './markdownComponents';
import { MarkdownRenderContext, MarkdownRenderContextValue } from './markdownContext';
import { SelectionNoteButton } from './SelectionNoteButton';

type MarkdownProps = React.ComponentProps<typeof ReactMarkdown>;

// Module-level so ReactMarkdown sees the same plugins and components on every render
const REMARK_PLUGINS: MarkdownProps['remarkPlugins'] = [remarkGfm, remarkMath, remarkLuminaStructure];
const REHYPE_PLUGINS: MarkdownProps['rehypePlugins'] = [rehypeRaw, rehypeSanitizeRaw, [rehypeKatex, { throwOnError: false, strict: false }]];
/** Also allows images embedded as data: URLs, which ReactMarkdown removes by default */
const keepSafeUrl = (url: string) => (isSafeUrl(url) ? url : '');

const FONT_CLASSES = { sans: 'font-sans', serif: 'font-serif', mono: 'font-mono' };
const SIZE_CLASSES = { sm: 'text-sm', md: 'text-[15px]', lg: 'text-lg', xl: 'text-xl' };
const WIDTH_CLASSES = { narrow: 'max-w-lg', standard: 'max-w-2xl', wide: 'max-w-none', full: 'max-w-none' };

function groupByLine(comments: CommentAnnotation[]) {
  const map = new Map<number, CommentAnnotation[]>();
  comments.forEach((c) => c.line && map.set(c.line, [...(map.get(c.line) ?? []), c]));
  return map;
}

export const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  const { activeDocument, setActiveHeadingId, setActiveCommentTarget, activeFileComments, settings, jumpToComment, openFilePath, theme } = useViewer();
  const containerRef = useRef<HTMLDivElement>(null);
  const isDark = isDarkTheme(theme);

  const renderContext = useMemo<MarkdownRenderContextValue>(
    () => ({
      isDark,
      documentPath: activeDocument.path,
      commentsByLine: groupByLine(activeFileComments),
      onAddLineComment: (line, selectedText) => setActiveCommentTarget({ line, selectedText }),
      onJumpToComment: jumpToComment,
      onOpenLinkedDocument: openFilePath,
    }),
    [isDark, activeDocument.path, activeFileComments, setActiveCommentTarget, jumpToComment, openFilePath]
  );

  // Parse only when the text changes, not on every context update (scroll spy, comments, ...)
  const rendered = useMemo(
    () => (
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} rehypePlugins={REHYPE_PLUGINS} components={MARKDOWN_COMPONENTS} urlTransform={keepSafeUrl}>
        {content}
      </ReactMarkdown>
    ),
    [content]
  );
  useScrollSpy(containerRef, rendered, setActiveHeadingId);

  return (
    <div ref={containerRef} className={`relative w-full select-text ${FONT_CLASSES[settings.fontFamily]} ${SIZE_CLASSES[settings.fontSize]}`}>
      {/* Outside the zoomed page, so it is positioned in window coordinates */}
      {createPortal(<SelectionNoteButton containerRef={containerRef} />, document.body)}
      <div className={`mx-auto w-full ${WIDTH_CLASSES[settings.contentWidth]} markdown-body print:!max-w-none`}>
        <ErrorBoundary fallbackTitle="This document could not be shown" resetKey={content}>
          <MarkdownRenderContext.Provider value={renderContext}>{rendered}</MarkdownRenderContext.Provider>
        </ErrorBoundary>
      </div>
    </div>
  );
};
