import { ipcMain } from 'electron';
import fs from 'fs';
import path from 'path';
import { openGrantedFile } from './fileHandlers';
import { getMainWindow } from './mainWindow';

let pendingFile: string | null = null;
let rendererIsListening = false;

/** The first existing file named on a command line, e.g. from a double-click in Explorer */
export function filePathFromArgs(args: string[]): string | null {
  for (const arg of args.slice(1)) {
    if (arg.startsWith('-') || arg === '.' || /(electron\.exe|main\.js)$/i.test(arg)) continue;
    if (fs.existsSync(arg) && fs.statSync(arg).isFile()) return path.resolve(arg);
  }
  return null;
}

/** Sends the file to the app window, or keeps it until the window is ready for it */
export async function openFromSystem(filePath: string | null) {
  if (!filePath) return;
  const win = getMainWindow();
  if (!win || !rendererIsListening) {
    pendingFile = filePath;
    return;
  }
  try {
    win.webContents.send('file:opened-from-system', await openGrantedFile(filePath));
  } catch (err) {
    console.error('Could not open', filePath, err);
  }
}

export function registerSystemOpen() {
  ipcMain.on('app:listening', () => {
    rendererIsListening = true;
    const filePath = pendingFile;
    pendingFile = null;
    void openFromSystem(filePath);
  });
}

export const resetSystemOpen = () => {
  rendererIsListening = false;
};
