const PAGE_STYLES = `
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; max-width: 860px; margin: 40px auto; padding: 0 20px; color: #1e293b; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
    th { background: #f1f5f9; }
    pre { background: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px; overflow-x: auto; }
    code { font-family: Consolas, monospace; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; }
    pre code { background: transparent; padding: 0; }
    blockquote { border-left: 4px solid #3b82f6; margin: 0; padding-left: 16px; color: #475569; }
    img, svg { max-width: 100%; }`;

export const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const htmlPage = (title: string, body: string, styles = PAGE_STYLES) => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <style>${styles}
  </style>
</head>
<body>
  ${body}
</body>
</html>`;

/**
 * A copy of the rendered document without app controls. Formulas become MathML,
 * which browsers draw without KaTeX's stylesheet, or TeX source for Word.
 */
export function cloneForExport(preview: Element, math: 'mathml' | 'tex'): HTMLElement {
  const clone = preview.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('button, .no-print').forEach((el) => el.remove());
  clone.querySelectorAll('.katex').forEach((formula) => {
    const mathml = formula.querySelector('math');
    const tex = formula.querySelector('annotation')?.textContent;
    if (math === 'mathml' && mathml) formula.replaceWith(mathml);
    else if (tex) formula.replaceWith(document.createTextNode(tex));
  });
  if (math === 'tex') {
    clone.querySelectorAll<HTMLInputElement>('input[type="checkbox"]').forEach((box) => {
      box.replaceWith(document.createTextNode(box.checked ? '[x] ' : '[ ] '));
    });
  }
  return clone;
}

export const findPreview = () => document.querySelector('.latex-preview') ?? document.querySelector('.markdown-body');
