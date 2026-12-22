import React, { useContext } from 'react';
import type { Components } from 'react-markdown';
import type { Element } from 'hast';
import { toString as hastToString } from 'hast-util-to-string';
import { isDocumentPath, isExternalUrl, resolveDocumentPath, toFileUrl } from '../../utils/documentPaths';
import { CodeBlock } from './CodeBlock';
import { CommentableParagraph } from './CommentableParagraph';
import { MarkdownRenderContext } from './markdownContext';
import { CalloutAlert, isCalloutType } from './CalloutAlert';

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
  <div className="overflow-x-auto my-6">
    <table className="w-full text-left" {...props}>
      {children}
    </table>
  </div>
);

export const MARKDOWN_COMPONENTS: Components = {
  a: Link,
  img: Image,
  pre: Pre,
  code: InlineCode,
  blockquote: Blockquote,
  table: Table,
  p: CommentableParagraph,
};
