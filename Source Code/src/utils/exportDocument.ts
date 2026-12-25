const PAGE_STYLES = `
    body { font-family: Cambria, Georgia, 'Times New Roman', serif; line-height: 1.6; max-width: 720px; margin: 48px auto; padding: 0 20px; color: #1c1c1e; }
    h1 { text-align: center; } p { text-align: justify; hyphens: auto; } a { color: #23476d; }
    table { margin: 20px auto; border-collapse: collapse; border-top: 1.5px solid #1c1c1e; border-bottom: 1.5px solid #1c1c1e; }
    th { border-bottom: 1px solid #1c1c1e; } th, td { padding: 4px 12px; text-align: left; }
    pre { border: 1px solid #d6d6d2; padding: 12px; overflow-x: auto; }
    code { font-family: Consolas, monospace; font-size: 0.9em; }
    blockquote { border-left: 2px solid #d6d6d2; margin: 1em 0; padding-left: 16px; color: #4f4f4d; }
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

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const findPreview = () => document.querySelector('.latex-preview') ?? document.querySelector('.markdown-body');

/** The preview, once its page and diagrams are drawn. Gives up waiting after 10 seconds. */
export async function previewWhenReady(): Promise<Element | null> {
  await wait(100); // A change of view or theme shows on the next render
  for (let tries = 0; tries < 200; tries++) {
    if (findPreview() && !document.querySelector('[data-preview-loading]')) break;
    await wait(50);
  }
  return findPreview();
}
