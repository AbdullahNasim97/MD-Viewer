import { useCallback, useRef } from 'react';
import type { SaveResult } from '../../electron/preload';
import type { RunBusy } from '../context/useBusy';
import { DocumentTab, ThemeMode, ViewMode } from '../types';
import { downloadTextFile } from '../utils/downloadFile';
import { cloneForExport, htmlPage, previewWhenReady } from '../utils/exportDocument';
import { replaceDiagrams } from '../utils/svgToPng';

interface UseExportSuiteOptions {
  activeDocument: DocumentTab;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  setThemeOverride: (theme: ThemeMode | null) => void;
  notify: (message: string) => void;
  runBusy: RunBusy;
}

export function useExportSuite({ activeDocument, viewMode, setViewMode, setThemeOverride, notify, runBusy }: UseExportSuiteOptions) {
  /** Exports copy the rendered preview, so show it (in light colours) while they run */
  const exportPreview = useCallback(
    async (run: (preview: Element) => Promise<SaveResult | void>) => {
      const needsPreview = viewMode === 'source';
      if (needsPreview) setViewMode('continuous');
      setThemeOverride('light');
      try {
        const preview = await previewWhenReady();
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

  const isExporting = useRef(false);
  const withPreview = useCallback(
    async (format: string, run: (preview: Element) => Promise<SaveResult | void>) => {
      if (isExporting.current) return;
      isExporting.current = true;
      await runBusy(`Exporting to ${format}…`, () => exportPreview(run));
      isExporting.current = false;
    },
    [runBusy, exportPreview]
  );

  const { name } = activeDocument;
  const baseName = name.replace(/\.[^.]+$/, '') || 'document';

  const exportToPdf = useCallback(
    () => withPreview('PDF', async () => (window.electronAPI ? window.electronAPI.exportPdf(name) : window.print())),
    [withPreview, name]
  );

  const exportToHtml = useCallback(
    () =>
      withPreview('HTML', async (preview) => {
        const htmlContent = htmlPage(baseName, cloneForExport(preview, 'mathml').innerHTML);
        if (window.electronAPI) return window.electronAPI.exportHtml({ htmlContent, defaultName: name });
        downloadTextFile(`${baseName}.html`, htmlContent, 'text/html');
      }),
    [withPreview, baseName, name]
  );

  const exportToDocx = useCallback(
    () =>
      withPreview('Word', async (preview) => {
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
