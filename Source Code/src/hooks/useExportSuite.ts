import { useCallback } from 'react';
import { DocumentTab } from '../types';

export function useExportSuite(activeDocument: DocumentTab) {
  const exportToPdf = useCallback(async () => {
    if (window.electronAPI?.exportPdf) {
      await window.electronAPI.exportPdf();
    } else {
      window.print();
    }
  }, []);

  const exportToHtml = useCallback(async () => {
    const previewEl = document.querySelector('.markdown-body') || document.querySelector('.latex-preview');
    const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${activeDocument.name}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; max-width: 860px; margin: 40px auto; padding: 0 20px; color: #1e293b; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
    th { background: #f1f5f9; }
    pre { background: #0f1115; color: #f8fafc; padding: 16px; border-radius: 8px; overflow-x: auto; }
    code { font-family: monospace; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; color: #e11d48; }
    pre code { background: transparent; color: inherit; }
    blockquote { border-left: 4px solid #3b82f6; margin: 0; padding-left: 16px; color: #475569; }
  </style>
</head>
<body>
  ${previewEl ? previewEl.innerHTML : ''}
</body>
</html>`;

    if (window.electronAPI?.exportHtml) {
      await window.electronAPI.exportHtml({
        htmlContent,
        defaultName: activeDocument.name,
      });
    } else {
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = activeDocument.name.replace(/\.(md|tex)$/, '') + '.html';
      a.click();
      URL.revokeObjectURL(url);
    }
  }, [activeDocument]);

  const exportToDocx = useCallback(async () => {
    const previewEl = document.querySelector('.markdown-body') || document.querySelector('.latex-preview');
    if (!previewEl) return;

    // Clone element and clean up non-printable elements like gutter buttons
    const clone = previewEl.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('button').forEach((btn) => btn.remove());
    clone.querySelectorAll('input[type="checkbox"]').forEach((box) => {
      const isChecked = (box as HTMLInputElement).checked;
      const span = document.createElement('span');
      span.textContent = isChecked ? ' [x] ' : ' [ ] ';
      box.replaceWith(span);
    });

    const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${activeDocument.name}</title>
</head>
<body>
  ${clone.innerHTML}
</body>
</html>`;

    if (window.electronAPI?.exportDocx) {
      await window.electronAPI.exportDocx({
        htmlContent,
        defaultName: activeDocument.name,
      });
    } else {
      // Browser fallback: HTML-Word XML mime type blob
      const header =
        "<html xmlns:o='urn:schemas-microsoft-com:office:office' " +
        "xmlns:w='urn:schemas-microsoft-com:office:word' " +
        "xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'></head><body>";
      const footer = '</body></html>';
      const wordHtml = header + clone.innerHTML + footer;
      const blob = new Blob(['\ufeff', wordHtml], {
        type: 'application/msword;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = (activeDocument.name ? activeDocument.name.replace(/\.(md|tex)$/, '') : 'document') + '.doc';
      a.click();
      URL.revokeObjectURL(url);
    }
  }, [activeDocument]);

  return {
    exportToPdf,
    exportToHtml,
    exportToDocx,
  };
}
