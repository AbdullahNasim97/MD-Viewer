import React, { useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import hljs from 'highlight.js';
import { MermaidDiagram } from './MermaidDiagram';

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function highlight(code: string, language?: string): string {
  const lang = language?.toLowerCase().trim();
  try {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value;
    }
    // Untagged blocks stay plain: auto-detection is slow and often guesses wrong
    return escapeHtml(code);
  } catch {
    return escapeHtml(code);
  }
}

const HighlightedCode: React.FC<{ language?: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);
  const html = useMemo(() => highlight(code, language), [code, language]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      () => undefined
    );
  };

  return (
    <div className="relative group overflow-hidden my-4 border border-neutral-200 dark:border-[#282d37] bg-neutral-50 dark:bg-[#0d1117] text-neutral-800 dark:text-neutral-100 transition-colors">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-neutral-100 dark:bg-[#161b22] border-b border-neutral-200 dark:border-[#21262d] text-xs text-neutral-500 dark:text-neutral-400 select-none">
        <span className="font-mono uppercase font-semibold text-[11px] text-neutral-600 dark:text-neutral-300 tracking-wider">
          {language || 'code'}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center space-x-1.5 px-2 py-0.5 rounded text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/80 dark:hover:bg-[#30363d] transition-colors"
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
      <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed m-0 border-0 bg-transparent">
        <code
          className={`hljs font-mono ${language ? `language-${language}` : ''}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </pre>
    </div>
  );
};

// Dispatcher only: each branch is its own component, so hooks never change order
export const CodeBlock: React.FC<{ language?: string; code: string; isDark: boolean }> = ({ language, code, isDark }) =>
  language === 'mermaid'
    ? <MermaidDiagram chart={code} isDark={isDark} />
    : <HighlightedCode language={language} code={code} />;
