import { ipcMain, shell } from 'electron';
import fs from 'fs';
import { getGrants } from './fileHandlers';
import { getMainWindow, windowOf } from './mainWindow';
import { openExternalSafely } from './navigationGuard';

export function registerWindowHandlers() {
  ipcMain.handle('window:minimize', (event) => windowOf(event)?.minimize());
  ipcMain.handle('window:close', (event) => windowOf(event)?.close());
  ipcMain.handle('window:isMaximized', (event) => windowOf(event)?.isMaximized() ?? false);
  ipcMain.handle('window:maximize', (event) => {
    const win = windowOf(event);
    if (win?.isMaximized()) win.unmaximize();
    else win?.maximize();
  });
  ipcMain.handle('window:toggleFullScreen', (event) => {
    const win = windowOf(event);
    win?.setFullScreen(!win.isFullScreen());
  });
  ipcMain.handle('app:setTitle', (_event, title: string) => getMainWindow()?.setTitle(`${title} - Lumina`));

  ipcMain.handle('shell:openExternal', async (_event, url: string) => {
    try {
      return await openExternalSafely(url);
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });
  ipcMain.handle('shell:showItemInFolder', (_event, filePath: string) => {
    if (!filePath || !getGrants().canRead(filePath) || !fs.existsSync(filePath)) {
      return { success: false, error: 'File does not exist on disk' };
    }
    shell.showItemInFolder(filePath);
    return { success: true };
  });
}
