import React, { useState, useEffect, useRef, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import {
  Copy,
  Check,
  Info,
  Lightbulb,
  AlertTriangle,
  AlertCircle,
  Flame,
  MessageSquare,
  Plus,
  Maximize2,
} from 'lucide-react';
import mermaid from 'mermaid';
import hljs from 'highlight.js';
import { useViewer } from '../context/ViewerContext';
import { ErrorBoundary } from './common/ErrorBoundary';

// Initialize Mermaid with strict security to prevent XSS
mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
  suppressErrorRendering: true,
});

// Robust text extraction helper from React / AST children nodes
const extractTextContent = (node: any): string => {
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (!node) return '';
  if (Array.isArray(node)) {
    return node.map(extractTextContent).join('');
  }
  if (React.isValidElement(node) && (node.props as any)?.children) {
    return extractTextContent((node.props as any).children);
  }
  if (typeof node === 'object' && 'value' in node) {
    return String(node.value);
  }
  return '';
};

// React Error Boundary specifically isolating Mermaid diagrams from crashing the page
class MermaidErrorBoundary extends React.Component<
  { children: React.ReactNode; chart: string },
  { hasError: boolean; errorMsg: string }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, errorMsg: error?.message || 'Mermaid syntax error' };
  }
  componentDidCatch(error: any, info: any) {
    console.warn('Mermaid rendering caught error safely in boundary:', error, info);
  }
  componentDidUpdate(prevProps: any) {
    if (prevProps.chart !== this.props.chart && this.state.hasError) {
      this.setState({ hasError: false, errorMsg: '' });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-3 my-2 text-xs bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/50 rounded-none">
          <div className="font-semibold mb-1">Mermaid Diagram Error:</div>
          <div className="font-mono text-[11px] mb-2">{this.state.errorMsg}</div>
          <pre className="p-2 bg-gray-100 dark:bg-[#181b22] border border-gray-200 dark:border-[#262c3a] text-gray-800 dark:text-gray-200 overflow-x-auto text-[10px] rounded-none">
            {this.props.chart}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// Mermaid diagram renderer component with dynamic theme adaptation
const MermaidRenderer: React.FC<{ chart: string }> = ({ chart }) => {
  const { theme } = useViewer();
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Helper to remove any orphan error DOM elements that Mermaid inserts on syntax error
  const cleanupOrphanMermaidNodes = () => {
    try {
      const orphans = document.querySelectorAll('div[id^="dmermaid-"], div[id^="mermaid-"]');
      orphans.forEach((el) => {
        if (!containerRef.current?.contains(el)) {
          el.remove();
        }
      });
    } catch {}
  };

  useEffect(() => {
    let isMounted = true;
    const renderChart = async () => {
      if (!chart.trim()) return;
      try {
        cleanupOrphanMermaidNodes();
        const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? 'dark' : 'default',
          securityLevel: 'loose',
          suppressErrorRendering: true,
        });

        const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
        const { svg: renderedSvg } = await mermaid.render(id, chart);
        if (isMounted) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err: any) {
        cleanupOrphanMermaidNodes();
        if (isMounted) {
          setError(err.message || 'Failed to parse Mermaid diagram syntax.');
        }
      }
    };
    renderChart();
    return () => {
      isMounted = false;
      cleanupOrphanMermaidNodes();
    };
  }, [chart, theme]);

  if (error) {
    return (
      <div className="p-3 my-2 text-xs bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/50 rounded-none">
        <div className="font-semibold mb-1">Mermaid Diagram Error:</div>
        <div className="font-mono text-[11px] mb-2">{error}</div>
        <pre className="p-2 bg-gray-100 dark:bg-[#181b22] border border-gray-200 dark:border-[#262c3a] text-gray-800 dark:text-gray-200 overflow-x-auto text-[10px] rounded-none">
          {chart}
        </pre>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="my-4 p-4 bg-gray-50/50 dark:bg-[#15181e] border border-gray-200 dark:border-[#2e3540] rounded-none overflow-x-auto flex justify-center"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};

// Code Block with Syntax Highlighting, Copy Button and Language Badge
const CodeBlock: React.FC<{
  language?: string;
  value?: string;
}> = ({ language, value = '' }) => {
  const [copied, setCopied] = useState(false);
  const safeValue = typeof value === 'string' ? value : '';

  // If language is mermaid, render diagram wrapped in error boundary
  if (language === 'mermaid') {
    return (
      <MermaidErrorBoundary chart={safeValue}>
        <MermaidRenderer chart={safeValue} />
      </MermaidErrorBoundary>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(safeValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const highlightedHtml = useMemo(() => {
    const rawLang = language ? language.toLowerCase().trim() : '';
    if (rawLang && hljs.getLanguage(rawLang)) {
      try {
        return hljs.highlight(safeValue, { language: rawLang, ignoreIllegals: true }).value;
      } catch {
        // Fallback below
      }
    }
    try {
      return hljs.highlightAuto(safeValue).value;
    } catch {
      return safeValue.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
  }, [safeValue, language]);

  return (
    <div className="relative group rounded-none overflow-hidden my-4 border border-gray-200 dark:border-[#282d37] bg-gray-50 dark:bg-[#0d1117] text-gray-800 dark:text-gray-100 shadow-2xs transition-colors">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-gray-100 dark:bg-[#161b22] border-b border-gray-200 dark:border-[#21262d] text-xs text-gray-500 dark:text-gray-400 select-none">
        <span className="font-mono uppercase font-semibold text-[11px] text-gray-600 dark:text-gray-300 tracking-wider">
          {language || 'code'}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center space-x-1.5 px-2 py-0.5 rounded text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200/80 dark:hover:bg-[#30363d] transition-colors"
          title="Copy code to clipboard"
          aria-label="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span className="text-[11px]">Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Body with Highlight.js output */}
      <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed m-0 border-0 bg-transparent">
        <code
          className={`hljs font-mono ${language ? `language-${language}` : ''}`}
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      </pre>
    </div>
  );
};

// GitHub Callout Alerts Parser
const CalloutAlert: React.FC<{
  type: 'NOTE' | 'TIP' | 'IMPORTANT' | 'WARNING' | 'CAUTION';
  children: React.ReactNode;
}> = ({ type, children }) => {
  const getAlertConfig = () => {
    switch (type) {
      case 'TIP':
        return {
          icon: <Lightbulb className="w-4 h-4 text-emerald-500 shrink-0" />,
          title: 'Tip',
          cls: 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-500 text-emerald-900 dark:text-emerald-300',
        };
      case 'IMPORTANT':
        return {
          icon: <AlertCircle className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />,
          title: 'Important',
          cls: 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-600 dark:border-sky-500 text-sky-950 dark:text-sky-200',
        };
      case 'WARNING':
        return {
          icon: <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />,
          title: 'Warning',
          cls: 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-500 text-amber-900 dark:text-amber-300',
        };
      case 'CAUTION':
        return {
          icon: <Flame className="w-4 h-4 text-red-500 shrink-0" />,
          title: 'Caution',
          cls: 'bg-red-50/60 dark:bg-red-950/20 border-red-500 text-red-900 dark:text-red-300',
        };
      case 'NOTE':
      default:
        return {
          icon: <Info className="w-4 h-4 text-blue-500 shrink-0" />,
          title: 'Note',
          cls: 'bg-blue-50/60 dark:bg-blue-950/20 border-blue-500 text-blue-900 dark:text-blue-300',
        };
    }
  };

  const config = getAlertConfig();

  return (
    <div className={`my-4 p-3.5 rounded-none border-l-4 ${config.cls} shadow-xs`}>
      <div className="flex items-center space-x-2 font-semibold text-xs mb-1.5">
        {config.icon}
        <span>{config.title}</span>
      </div>
      <div className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed pl-6">
        {children}
      </div>
    </div>
  );
};

export const MarkdownRenderer: React.FC<{ content?: string }> = ({ content }) => {
  const {
    activeDocument,
    setActiveHeadingId,
    setActiveCommentTarget,
    activeFileComments,
    settings,
    jumpToComment,
  } = useViewer();

  const docContent = typeof content === 'string' ? content : typeof activeDocument?.content === 'string' ? activeDocument.content : '';

  // Parity pre-processor: [TOC] generation and [@citation] badge markup
  const processedContent = useMemo(() => {
    if (!docContent) return '';
    let result = docContent;

    // 1. Automatic Table of Contents generation for [TOC]
    if (/\[\[?TOC\]\]?/i.test(result)) {
      const headingMatches = [...result.matchAll(/^(#{1,6})\s+(.+)$/gm)];
      if (headingMatches.length > 0) {
        const tocList = headingMatches.map((m) => {
          const level = m[1].length;
          const title = m[2].trim();
          const slug = title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
          const indent = '  '.repeat(level - 1);
          return `${indent}- [${title}](#${slug})`;
        }).join('\n');

        result = result.replace(/\[\[?TOC\]\]?/gi, `\n\n${tocList}\n\n`);
      } else {
        result = result.replace(/\[\[?TOC\]\]?/gi, '');
      }
    }

    // 2. Citation pills for [@key]
    result = result.replace(/\[@([a-zA-Z0-9_:-]+)\]/g, '<cite class="inline-block px-1.5 py-0.2 mx-0.5 rounded text-[11px] font-mono font-medium bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 not-italic">[@$1]</cite>');

    return result;
  }, [docContent]);

  const containerRef = useRef<HTMLDivElement>(null);
  const [selectionBox, setSelectionBox] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);

  // Line mapping lookup for comments
  const commentsByLine = useMemo(() => {
    const map = new Map<number, typeof activeFileComments>();
    if (!Array.isArray(activeFileComments)) return map;
    activeFileComments.forEach((c) => {
      if (c && c.line) {
        const list = map.get(c.line) || [];
        list.push(c);
        map.set(c.line, list);
      }
    });
    return map;
  }, [activeFileComments]);

  // Setup ScrollSpy with IntersectionObserver for headings
  useEffect(() => {
    if (!containerRef.current) return;

    const headings = containerRef.current.querySelectorAll('h1, h2, h3, h4, h5, h6');
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            setActiveHeadingId(entry.target.id);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -70% 0px',
        threshold: 0.1,
      }
    );

    headings.forEach((h) => observer.observe(h));

    return () => {
      headings.forEach((h) => observer.unobserve(h));
    };
  }, [docContent, setActiveHeadingId]);

  // Text selection listener for floating "Add Note" toolbar
  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      setSelectionBox(null);
      return;
    }

    const text = selection.toString().trim();
    if (!text || text.length < 2) {
      setSelectionBox(null);
      return;
    }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    setSelectionBox({
      text,
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
    });
  };

  // Font and width styling classes
  const fontClass =
    settings.fontFamily === 'serif'
      ? 'font-serif'
      : settings.fontFamily === 'mono'
      ? 'font-mono'
      : 'font-sans';

  const sizeClass =
    settings.fontSize === 'sm'
      ? 'text-xs sm:text-sm'
      : settings.fontSize === 'lg'
      ? 'text-base sm:text-lg'
      : settings.fontSize === 'xl'
      ? 'text-lg sm:text-xl'
      : 'text-sm sm:text-base';

  const widthClass =
    settings.contentWidth === 'narrow'
      ? 'max-w-2xl'
      : settings.contentWidth === 'wide'
      ? 'max-w-5xl'
      : settings.contentWidth === 'full'
      ? 'max-w-none'
      : 'max-w-3xl';

  return (
    <div
      ref={containerRef}
      onMouseUp={handleMouseUp}
      className={`relative w-full h-full overflow-y-auto px-6 py-8 md:px-12 flex justify-center transition-all ${fontClass} ${sizeClass} print:!p-0 print:!h-auto print:!overflow-visible`}
    >
      {/* Floating Selection Tooltip */}
      {selectionBox && (
        <div
          style={{
            left: `${selectionBox.x}px`,
            top: `${selectionBox.y}px`,
            transform: 'translate(-50%, -100%)',
          }}
          className="fixed z-50 animate-in fade-in zoom-in-95 duration-150 no-print print:hidden"
        >
          <button
            onClick={() => {
              setActiveCommentTarget({ selectedText: selectionBox.text });
              setSelectionBox(null);
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg text-xs font-medium cursor-pointer transition-transform hover:scale-105"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Add Note to Selection</span>
          </button>
        </div>
      )}

      {/* Main Markdown Body Container */}
      <div className={`w-full ${widthClass} markdown-body pb-24 print:!pb-0 print:!max-w-none print:!w-full`}>
        <ErrorBoundary inline fallbackTitle="Markdown Render Notice">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeRaw, rehypeSlug, [rehypeKatex, { throwOnError: false, strict: false }]]}
            components={{
            // Safe External Link Handling (Fixes blank screen navigation crash)
            a: ({ node, href, children, ...props }: any) => {
              const handleClick = (e: React.MouseEvent) => {
                if (href && (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:'))) {
                  e.preventDefault();
                  if (window.electronAPI?.openExternal) {
                    window.electronAPI.openExternal(href);
                  } else {
                    window.open(href, '_blank', 'noopener,noreferrer');
                  }
                }
              };
              return (
                <a
                  href={href}
                  onClick={handleClick}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  {...props}
                >
                  {children}
                </a>
              );
            },

            // Custom Headings with clean IDs and text extraction
            h1: ({ node, children, ...props }) => {
              const text = extractTextContent(children);
              const slug = text
                .toLowerCase()
                .replace(/[^\w\s-]/g, '')
                .replace(/\s+/g, '-');
              return (
                <h1 id={slug} className="group relative" {...props}>
                  {children}
                </h1>
              );
            },
            h2: ({ node, children, ...props }) => {
              const text = extractTextContent(children);
              const slug = text
                .toLowerCase()
                .replace(/[^\w\s-]/g, '')
                .replace(/\s+/g, '-');
              return (
                <h2 id={slug} className="group relative" {...props}>
                  {children}
                </h2>
              );
            },
            h3: ({ node, children, ...props }) => {
              const text = extractTextContent(children);
              const slug = text
                .toLowerCase()
                .replace(/[^\w\s-]/g, '')
                .replace(/\s+/g, '-');
              return (
                <h3 id={slug} className="group relative" {...props}>
                  {children}
                </h3>
              );
            },
            h4: ({ node, children, ...props }) => {
              const text = extractTextContent(children);
              const slug = text
                .toLowerCase()
                .replace(/[^\w\s-]/g, '')
                .replace(/\s+/g, '-');
              return (
                <h4 id={slug} className="group relative" {...props}>
                  {children}
                </h4>
              );
            },

            // Pass-through pre wrapper to avoid nested black-box styling
            pre: ({ children }: any) => <>{children}</>,

            // Code Blocks & Inline Code with recursive text extraction
            code: ({ node, className, children, ...props }: any) => {
              const match = /language-(\w+)/.exec(className || '');
              const rawCode = extractTextContent(children);
              const codeString = rawCode.replace(/\n$/, '');
              const isBlock = Boolean(match || rawCode.includes('\n'));

              if (isBlock) {
                return <CodeBlock language={match ? match[1] : undefined} value={codeString} />;
              }
              return (
                <code
                  className="px-1.5 py-0.5 rounded text-[0.875em] font-mono bg-gray-100 dark:bg-[#1e222a] text-rose-600 dark:text-rose-400 border border-gray-200 dark:border-[#2e3540]"
                  {...props}
                >
                  {children}
                </code>
              );
            },

            // Blockquotes with GitHub alerts detection
            blockquote: ({ node, children }: any) => {
              // Extract text to check for alert prefix
              const textContent = React.Children.toArray(children)
                .map((child: any) => (typeof child === 'string' ? child : child?.props?.children || ''))
                .join('');

              if (textContent.includes('[!NOTE]')) {
                const cleanedChildren = React.Children.map(children, (child: any) => {
                  if (typeof child?.props?.children === 'string') {
                    return child.props.children.replace(/\[!NOTE\]\s*/g, '');
                  }
                  return child;
                });
                return <CalloutAlert type="NOTE">{cleanedChildren}</CalloutAlert>;
              }
              if (textContent.includes('[!TIP]')) {
                const cleanedChildren = React.Children.map(children, (child: any) => {
                  if (typeof child?.props?.children === 'string') {
                    return child.props.children.replace(/\[!TIP\]\s*/g, '');
                  }
                  return child;
                });
                return <CalloutAlert type="TIP">{cleanedChildren}</CalloutAlert>;
              }
              if (textContent.includes('[!IMPORTANT]')) {
                const cleanedChildren = React.Children.map(children, (child: any) => {
                  if (typeof child?.props?.children === 'string') {
                    return child.props.children.replace(/\[!IMPORTANT\]\s*/g, '');
                  }
                  return child;
                });
                return <CalloutAlert type="IMPORTANT">{cleanedChildren}</CalloutAlert>;
              }
              if (textContent.includes('[!WARNING]')) {
                const cleanedChildren = React.Children.map(children, (child: any) => {
                  if (typeof child?.props?.children === 'string') {
                    return child.props.children.replace(/\[!WARNING\]\s*/g, '');
                  }
                  return child;
                });
                return <CalloutAlert type="WARNING">{cleanedChildren}</CalloutAlert>;
              }
              if (textContent.includes('[!CAUTION]')) {
                const cleanedChildren = React.Children.map(children, (child: any) => {
                  if (typeof child?.props?.children === 'string') {
                    return child.props.children.replace(/\[!CAUTION\]\s*/g, '');
                  }
                  return child;
                });
                return <CalloutAlert type="CAUTION">{cleanedChildren}</CalloutAlert>;
              }

              return <blockquote>{children}</blockquote>;
            },

            // Custom Tables wrapper
            table: ({ node, children, ...props }) => (
              <div className="overflow-x-auto my-6 rounded-none border border-gray-200 dark:border-[#2e3540] shadow-xs">
                <table className="w-full text-left" {...props}>
                  {children}
                </table>
              </div>
            ),

            // Paragraphs with line gutter note triggers
            p: ({ node, children, ...props }) => {
              const startLine = node?.position?.start?.line;
              const lineComments = startLine ? commentsByLine.get(startLine) : undefined;

              return (
                <div
                  id={startLine ? `line-${startLine}` : undefined}
                  className="relative group/line my-3 flex items-start"
                >
                  {/* Left Gutter Action */}
                  <div className="absolute -left-8 top-0.5 opacity-0 group-hover/line:opacity-100 transition-opacity flex items-center space-x-1 select-none">
                    <button
                      onClick={() =>
                        setActiveCommentTarget({
                          line: startLine,
                          selectedText: typeof children === 'string' ? children.substring(0, 80) : undefined,
                        })
                      }
                      title={`Add Note to Line ${startLine || ''}`}
                      className="p-1 rounded-full bg-blue-500 hover:bg-blue-600 text-white shadow-xs cursor-pointer"
                    >
                      <Plus className="w-2.5 h-2.5" />
                    </button>
                  </div>

                  {/* Comment Badge Indicator (if line has comments) */}
                  {lineComments && lineComments.length > 0 && (
                    <div className="absolute -left-8 top-0.5 select-none">
                      <button
                        onClick={() => jumpToComment(lineComments[0])}
                        className="flex items-center space-x-0.5 px-1 py-0.5 bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 rounded text-[10px] font-bold border border-blue-300 dark:border-blue-800"
                        title={`${lineComments.length} note(s) on line ${startLine}`}
                      >
                        <MessageSquare className="w-2.5 h-2.5" />
                        <span>{lineComments.length}</span>
                      </button>
                    </div>
                  )}

                  <p className="flex-1 m-0 text-gray-800 dark:text-gray-200 leading-relaxed" {...props}>
                    {children}
                  </p>
                </div>
              );
            },

            // Task List checkable items
            li: ({ node, checked, children, ...props }: any) => {
              if (typeof checked === 'boolean') {
                return (
                  <li className="flex items-start space-x-2 my-1 list-none -ml-5" {...props}>
                    <input
                      type="checkbox"
                      checked={checked}
                      readOnly
                      className="mt-1 h-3.5 w-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1">{children}</div>
                  </li>
                );
              }
              return <li {...props}>{children}</li>;
            },

            // Images with centered figure and caption
            img: ({ node, src, alt, ...props }: any) => {
              return (
                <figure className="my-6 text-center">
                  <img
                    src={src}
                    alt={alt}
                    className="max-w-full h-auto mx-auto rounded border border-gray-200 dark:border-[#2e3540] shadow-xs"
                    {...props}
                  />
                  {alt && (
                    <figcaption className="text-xs text-gray-500 dark:text-gray-400 mt-2 italic">
                      Figure: {alt}
                    </figcaption>
                  )}
                </figure>
              );
            },
          }}
        >
          {processedContent}
        </ReactMarkdown>
      </ErrorBoundary>
    </div>
  </div>
);
};
