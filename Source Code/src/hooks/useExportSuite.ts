import { useCallback } from 'react';
import type { SaveResult } from '../../electron/preload';
import { DocumentTab, ThemeMode, ViewMode } from '../types';
import { downloadTextFile } from '../utils/downloadFile';
import { cloneForExport, findPreview, htmlPage } from '../utils/exportDocument';
import { replaceDiagrams } from '../utils/svgToPng';

interface UseExportSuiteOptions {
  activeDocument: DocumentTab;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  setThemeOverride: (theme: ThemeMode | null) => void;
  notify: (message: string) => void;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function useExportSuite({ activeDocument, viewMode, setViewMode, setThemeOverride, notify }: UseExportSuiteOptions) {
  /** Exports copy the rendered preview, so show it (in light colours) while they run */
  const withPreview = useCallback(
    async (run: (preview: Element) => Promise<SaveResult | void>) => {
      const needsPreview = viewMode === 'source';
      if (needsPreview) setViewMode('continuous');
      setThemeOverride('light');
      try {
        await wait(needsPreview ? 400 : 100);
        // Diagrams are redrawn for the light theme, which takes longer than text
        if (document.querySelector('.mermaid-diagram')) await wait(1200);
        const preview = findPreview();
        if (!preview) {
          notify('There is nothing to export yet.');
          return;
        }
        const result = await run(preview);
        if (result?.error) notify(`Export failed: ${result.error}`);
        else if (result?.path) notify(`Exported to ${result.path}`);
      } catch (err) {
        notify(`Export failed: ${err instanceof Error ? err.message : String(err)}`);
      } finally {
        setThemeOverride(null);
        if (needsPreview) setViewMode('source');
      }
    },
    [viewMode, setViewMode, setThemeOverride, notify]
  );

  const { name } = activeDocument;
  const baseName = name.replace(/\.[^.]+$/, '') || 'document';

  const exportToPdf = useCallback(
    () => withPreview(async () => (window.electronAPI ? window.electronAPI.exportPdf(name) : window.print())),
    [withPreview, name]
  );

  const exportToHtml = useCallback(
    () =>
      withPreview(async (preview) => {
        const htmlContent = htmlPage(baseName, cloneForExport(preview, 'mathml').innerHTML);
        if (window.electronAPI) return window.electronAPI.exportHtml({ htmlContent, defaultName: name });
        downloadTextFile(`${baseName}.html`, htmlContent, 'text/html');
      }),
    [withPreview, baseName, name]
  );

  const exportToDocx = useCallback(
    () =>
      withPreview(async (preview) => {
        const clone = cloneForExport(preview, 'tex');
        await replaceDiagrams(clone);
        const htmlContent = htmlPage(baseName, clone.innerHTML, '');
        if (window.electronAPI) return window.electronAPI.exportDocx({ htmlContent, defaultName: name });
        // Word opens HTML saved as .doc
        downloadTextFile(`${baseName}.doc`, `\ufeff${htmlContent}`, 'application/msword');
      }),
    [withPreview, baseName, name]
  );

  return { exportToPdf, exportToHtml, exportToDocx };
}
