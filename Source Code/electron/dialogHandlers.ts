import { dialog, ipcMain } from 'electron';
import path from 'path';
import { grantFile, openGrantedFile } from './fileHandlers';
import { windowOf } from './mainWindow';
import { writeTextFile } from './textFile';

const MARKDOWN = ['md', 'markdown', 'mdown', 'mkd'];
const LATEX = ['tex', 'latex', 'bib', 'sty', 'cls'];
const ALL_FILES = { name: 'All Files', extensions: ['*'] };

const SAVE_FILTERS = [
  { name: 'Markdown Document', extensions: MARKDOWN },
  { name: 'LaTeX Document', extensions: LATEX },
  { name: 'Text File', extensions: ['txt'] },
];

export function registerDialogHandlers() {
  ipcMain.handle('dialog:openFile', async (event) => {
    const win = windowOf(event);
    if (!win) return null;
    const { canceled, filePaths } = await dialog.showOpenDialog(win, {
      title: 'Open Document (Markdown or LaTeX)',
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'All Supported Documents', extensions: [...MARKDOWN, 'txt', ...LATEX] },
        { name: 'LaTeX Documents', extensions: LATEX },
        { name: 'Markdown Documents', extensions: [...MARKDOWN, 'txt'] },
        ALL_FILES,
      ],
    });
    if (canceled) return null;
    const opened = await Promise.all(
      filePaths.map((filePath) =>
        openGrantedFile(filePath).catch((err) => {
          dialog.showErrorBox('Could not open file', `${filePath}\n\n${err.message}`);
          return null;
        })
      )
    );
    return opened.filter((file) => file !== null);
  });

  ipcMain.handle('file:saveAs', async (event, { defaultName, content }: { defaultName: string; content: string }) => {
    const win = windowOf(event);
    if (!win) return { success: false, error: 'The window is closed.' };

    // List the document's own type first: Windows adds the first filter's extension
    const ext = path.extname(defaultName || '').slice(1).toLowerCase();
    const own = (filter: { extensions: string[] }) => Number(filter.extensions.includes(ext));
    const { canceled, filePath } = await dialog.showSaveDialog(win, {
      title: 'Save As',
      defaultPath: defaultName || 'document.md',
      filters: [...[...SAVE_FILTERS].sort((a, b) => own(b) - own(a)), ALL_FILES],
    });
    if (canceled || !filePath) return { success: false, canceled: true };

    try {
      const result = await writeTextFile(filePath, content);
      grantFile(filePath);
      return result;
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('dialog:confirmUnsaved', async (event, name: string) => {
    const win = windowOf(event);
    if (!win) return 'cancel';
    const { response } = await dialog.showMessageBox(win, {
      type: 'warning',
      title: 'Unsaved changes',
      message: `Save changes to "${name}" before closing it?`,
      detail: "Your changes will be lost if you don't save them.",
      buttons: ['Save', "Don't Save", 'Cancel'],
      defaultId: 0,
      cancelId: 2,
      noLink: true,
    });
    return (['save', 'discard', 'cancel'] as const)[response];
  });
}
