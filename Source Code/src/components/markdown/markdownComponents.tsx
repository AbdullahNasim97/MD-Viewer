import React, { createContext, useContext } from 'react';
import type { Components } from 'react-markdown';
import type { Element } from 'hast';
import { toString as hastToString } from 'hast-util-to-string';
import { MessageSquare, Plus } from 'lucide-react';
import { CommentAnnotation } from '../../types';
import { isDocumentPath, isExternalUrl, resolveDocumentPath, toFileUrl } from '../../utils/documentPaths';
import { CodeBlock } from './CodeBlock';
import { CalloutAlert, isCalloutType } from './CalloutAlert';

export interface MarkdownRenderContextValue {
  isDark: boolean;
  documentPath?: string;
  commentsByLine: Map<number, CommentAnnotation[]>;
  onAddLineComment: (line: number, text?: string) => void;
  onJumpToComment: (comment: CommentAnnotation) => void;
  onOpenLinkedDocument: (path: string) => void;
}

export const MarkdownRenderContext = createContext<MarkdownRenderContextValue>({
  isDark: false,
  commentsByLine: new Map(),
  onAddLineComment: () => undefined,
  onJumpToComment: () => undefined,
  onOpenLinkedDocument: () => undefined,
});

const scrollToAnchor = (hash: string) => {
  let id = hash;
  try {
    id = decodeURIComponent(hash);
  } catch {
    // Use the raw fragment
  }
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const Link: Components['a'] = ({ node: _node, href = '', children, ...props }) => {
  const { documentPath, onOpenLinkedDocument } = useContext(MarkdownRenderContext);

  // Never let the browser navigate: in Electron that replaces the app or opens a new window
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isExternalUrl(href)) {
      if (window.electronAPI?.openExternal) window.electronAPI.openExternal(href);
      else window.open(href, '_blank', 'noopener,noreferrer');
    } else if (href.startsWith('#')) {
      scrollToAnchor(href.slice(1));
    } else if (documentPath) {
      const target = resolveDocumentPath(documentPath, href);
      if (target && isDocumentPath(target)) onOpenLinkedDocument(target);
    }
  };

  return (
    <a {...props} href={href} onClick={handleClick} title={props.title ?? href}>
      {children}
    </a>
  );
};

const Image: Components['img'] = ({ node: _node, src = '', alt, ...props }) => {
  const { documentPath } = useContext(MarkdownRenderContext);
  const localPath = documentPath ? resolveDocumentPath(documentPath, src) : null;
  return (
    <img
      {...props}
      src={localPath ? toFileUrl(localPath) : src}
      alt={alt}
      loading="lazy"
      className="inline-block max-w-full h-auto align-middle"
    />
  );
};

const Pre: Components['pre'] = ({ node, children }) => {
  const { isDark } = useContext(MarkdownRenderContext);
  const codeEl = node?.children.find(
    (child): child is Element => child.type === 'element' && child.tagName === 'code'
  );
  if (!codeEl) return <pre>{children}</pre>;

  const classes = Array.isArray(codeEl.properties.className) ? codeEl.properties.className : [];
  const languageClass = classes.find((c) => String(c).startsWith('language-'));
  const language = languageClass ? String(languageClass).slice('language-'.length) : undefined;
  return <CodeBlock language={language} code={hastToString(codeEl).replace(/\n$/, '')} isDark={isDark} />;
};

// Only inline code reaches here: fenced blocks are rendered whole by Pre
const InlineCode: Components['code'] = ({ node: _node, ...props }) => <code {...props} />;

const Blockquote: Components['blockquote'] = ({ node: _node, children, ...props }) => {
  const callout = (props as Record<string, unknown>)['data-callout'];
  if (isCalloutType(callout)) return <CalloutAlert type={callout}>{children}</CalloutAlert>;
  return <blockquote {...props}>{children}</blockquote>;
};

const Table: Components['table'] = ({ node: _node, children, ...props }) => (
  <div className="overflow-x-auto my-6 border border-gray-200 dark:border-[#2e3540]">
    <table className="w-full text-left" {...props}>
      {children}
    </table>
  </div>
);

const Paragraph: Components['p'] = ({ node, children, ...props }) => {
  const { commentsByLine, onAddLineComment, onJumpToComment } = useContext(MarkdownRenderContext);
  const line = node?.position?.start.line;
  const lineComments = line ? commentsByLine.get(line) : undefined;

  return (
    <div id={line ? `line-${line}` : undefined} data-line={line} className="relative group/line">
      {line !== undefined && (
        <div className="absolute -left-8 top-0.5 flex items-center select-none no-print">
          {lineComments && lineComments.length > 0 ? (
            <button
              onClick={() => onJumpToComment(lineComments[0])}
              className="flex items-center space-x-0.5 px-1 py-0.5 bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 rounded text-[10px] font-bold border border-blue-300 dark:border-blue-800"
              title={`${lineComments.length} note(s) on line ${line}`}
            >
              <MessageSquare className="w-2.5 h-2.5" />
              <span>{lineComments.length}</span>
            </button>
          ) : (
            <button
              onClick={() => onAddLineComment(line, node ? hastToString(node).slice(0, 80) : undefined)}
              title={`Add Note to Line ${line}`}
              className="p-1 rounded-full bg-blue-500 hover:bg-blue-600 text-white opacity-0 group-hover/line:opacity-100 transition-opacity cursor-pointer"
            >
              <Plus className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
      )}
      <p className="m-0 text-gray-800 dark:text-gray-200 leading-relaxed" {...props}>
        {children}
      </p>
    </div>
  );
};

export const MARKDOWN_COMPONENTS: Components = {
  a: Link,
  img: Image,
  pre: Pre,
  code: InlineCode,
  blockquote: Blockquote,
  table: Table,
  p: Paragraph,
};
