import { dialog, ipcMain } from 'electron';
import fs from 'fs';
import path from 'path';
import { embedImages } from './embedImages';
import { WINDOW_COLOR, windowOf } from './mainWindow';

interface HtmlExport {
  htmlContent: string;
  defaultName: string;
}

const baseName = (name?: string) => (name ? path.parse(name).name : 'document');

/** Asks where to save, then writes whatever `produce` returns */
async function exportTo(
  event: Electron.IpcMainInvokeEvent,
  options: { title: string; name?: string; extension: string; type: string },
  produce: (win: Electron.BrowserWindow) => Promise<string | Uint8Array>
) {
  const win = windowOf(event);
  if (!win) return { success: false, error: 'The window is closed.' };
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: options.title,
    defaultPath: `${baseName(options.name)}.${options.extension}`,
    filters: [{ name: options.type, extensions: [options.extension] }],
  });
  if (canceled || !filePath) return { success: false, canceled: true };
  try {
    await fs.promises.writeFile(filePath, await produce(win));
    return { success: true, path: filePath };
  } catch (err: any) {
    console.error(`${options.title} failed:`, err);
    return { success: false, error: err.message };
  }
}

async function toDocx({ htmlContent, defaultName }: HtmlExport): Promise<Uint8Array> {
  const module = await import('html-to-docx');
  const convert = (module as any).default ?? module;
  const docx = await convert(await embedImages(htmlContent, 'word'), null, {
    table: { row: { cantSplit: true } },
    footer: true,
    pageNumber: true,
    title: baseName(defaultName),
  });
  return Buffer.from(docx);
}

async function toPdf(win: Electron.BrowserWindow): Promise<Uint8Array> {
  win.setBackgroundColor('#ffffff'); // It would fill the page margins
  try {
    return await win.webContents.printToPDF({
      printBackground: true,
      pageSize: 'A4',
      margins: { top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 },
    });
  } finally {
    win.setBackgroundColor(WINDOW_COLOR);
  }
}

export function registerExportHandlers() {
  ipcMain.handle('dialog:exportPdf', (event, name?: string) =>
    exportTo(event, { title: 'Export to PDF', name, extension: 'pdf', type: 'PDF Document' }, toPdf)
  );

  ipcMain.handle('dialog:exportHtml', (event, data: HtmlExport) =>
    exportTo(event, { title: 'Export HTML File', name: data.defaultName, extension: 'html', type: 'HTML Document' }, () => embedImages(data.htmlContent, 'html'))
  );

  ipcMain.handle('dialog:exportDocx', (event, data: HtmlExport) =>
    exportTo(event, { title: 'Export to Word Document (.docx)', name: data.defaultName, extension: 'docx', type: 'Microsoft Word Document' }, () => toDocx(data))
  );
}
