import React from 'react';
import katex from 'katex';

const cache = new Map<string, string>();
const MAX_CACHED = 2000;

export function renderKaTeX(latex: string, displayMode = false): React.ReactNode {
  const key = `${displayMode ? 'd' : 'i'}:${latex}`;
  let html = cache.get(key);
  if (html === undefined) {
    html = katex.renderToString(latex, { displayMode, throwOnError: false, strict: false });
    // Every keystroke inside a formula makes a new entry
    if (cache.size >= MAX_CACHED) cache.clear();
    cache.set(key, html);
  }
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
