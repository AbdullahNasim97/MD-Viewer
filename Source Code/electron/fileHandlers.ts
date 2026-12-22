import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import fs from 'fs';
import path from 'path';
import { isDocumentFile, PathGrants } from './pathGrants';
import { readTextFile, writeTextFile } from './textFile';

const grantsFile = () => path.join(app.getPath('userData'), 'path-grants.json');
let grants: PathGrants | null = null;
const deniedSaves = new Set<string>();

export function getGrants(): PathGrants {
  if (!grants) {
    try {
      grants = new PathGrants(JSON.parse(fs.readFileSync(grantsFile(), 'utf-8')));
    } catch {
      grants = new PathGrants();
    }
  }
  return grants;
}

function persistGrants() {
  fs.promises.writeFile(grantsFile(), JSON.stringify(getGrants())).catch((err) => {
    console.error('Failed to store path grants:', err);
  });
}

export function grantFile(filePath: string) {
  getGrants().grantFile(filePath);
  persistGrants();
}

export function grantFolder(folderPath: string) {
  getGrants().grantFolder(folderPath);
  persistGrants();
}

export async function openGrantedFile(filePath: string) {
  const file = await readTextFile(filePath);
  grantFile(filePath);
  return file;
}

async function askUser(win: BrowserWindow | null, action: 'Open' | 'Save', filePath: string) {
  if (!win) return false;
  const { response } = await dialog.showMessageBox(win, {
    type: 'question',
    title: `${action} file`,
    message: `${action} this file?`,
    detail: `${filePath}\n\nLumina has not been given access to this location yet.`,
    buttons: [action, 'Cancel'],
    defaultId: 1,
    cancelId: 1,
  });
  return response === 0;
}

const failure = (err: unknown) => ({ success: false as const, error: err instanceof Error ? err.message : String(err) });

export function registerFileHandlers() {
  ipcMain.handle('file:read', async (event, filePath: string, options?: { silent?: boolean }) => {
    try {
      if (!getGrants().canRead(filePath)) {
        const win = BrowserWindow.fromWebContents(event.sender);
        const allowed = !options?.silent && isDocumentFile(filePath) && (await askUser(win, 'Open', filePath));
        if (!allowed) return { success: false, error: 'Access to this file was not allowed.' };
      }
      return { ...(await openGrantedFile(filePath)), success: true };
    } catch (err) {
      return failure(err);
    }
  });

  // Only reachable with a real File object: the preload resolves its path
  ipcMain.handle('file:readDropped', async (_event, filePath: string) => {
    try {
      return { ...(await openGrantedFile(filePath)), success: true };
    } catch (err) {
      return failure(err);
    }
  });

  ipcMain.handle('file:save', async (event, { filePath, content }: { filePath: string; content: string }) => {
    try {
      if (!getGrants().canWrite(filePath)) {
        const win = BrowserWindow.fromWebContents(event.sender);
        const allowed = !deniedSaves.has(filePath) && isDocumentFile(filePath) && (await askUser(win, 'Save', filePath));
        if (!allowed) {
          deniedSaves.add(filePath);
          return { success: false, error: 'Saving to this location was not allowed. Use Save As.' };
        }
        grantFile(filePath);
      }
      return await writeTextFile(filePath, content);
    } catch (err) {
      return failure(err);
    }
  });
}
