import { app, BrowserWindow } from 'electron';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { guardNavigation } from './navigationGuard';

const here = path.dirname(fileURLToPath(import.meta.url));

const ICON_CANDIDATES = ['../build/icon.ico', '../dist/logo.png', '../public/logo.png'];

export const WINDOW_COLOR = '#121417';

let mainWindow: BrowserWindow | null = null;

export const getMainWindow = () => mainWindow;

/** The window that sent an IPC message, or the main window */
export const windowOf = (event: Electron.IpcMainInvokeEvent) =>
  BrowserWindow.fromWebContents(event.sender) ?? mainWindow;

export function createWindow() {
  const win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 850,
    minHeight: 580,
    backgroundColor: WINDOW_COLOR,
    show: false, // Until the start screen is drawn
    frame: false, // The header draws its own titlebar and window buttons
    titleBarStyle: 'hidden',
    title: 'Lumina',
    icon: ICON_CANDIDATES.map((p) => path.join(here, p)).find((p) => fs.existsSync(p)),
    webPreferences: {
      preload: path.join(here, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });
  mainWindow = win;
  guardNavigation(win.webContents);

  win.once('ready-to-show', () => win.show());
  win.webContents.on('did-fail-load', (_event, code, description, url) => {
    win.show();
    console.error('Failed to load the app:', code, description, url);
  });
  win.on('maximize', () => win.webContents.send('window:maximized-change', true));
  win.on('unmaximize', () => win.webContents.send('window:maximized-change', false));
  win.on('closed', () => {
    mainWindow = null;
  });

  if (process.env.VITE_DEV_SERVER_URL) win.loadURL(process.env.VITE_DEV_SERVER_URL);
  else win.loadFile(path.join(here, '../dist/index.html'));
}

export function focusOrCreateWindow() {
  if (!mainWindow) {
    if (app.isReady()) createWindow();
    return;
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.focus();
}
