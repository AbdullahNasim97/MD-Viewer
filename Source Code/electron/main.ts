import { app, BrowserWindow } from 'electron';
import { registerDialogHandlers } from './dialogHandlers';
import { registerExportHandlers } from './exportHandlers';
import { registerFileHandlers } from './fileHandlers';
import { createWindow, focusOrCreateWindow } from './mainWindow';
import { filePathFromArgs, openFromSystem, registerSystemOpen, resetSystemOpen } from './systemOpen';
import { registerWindowHandlers } from './windowHandlers';
import { registerWorkspaceHandlers } from './workspaceHandlers';

process.on('uncaughtException', (err) => console.error('Uncaught exception:', err));
process.on('unhandledRejection', (reason) => console.error('Unhandled rejection:', reason));

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  registerWindowHandlers();
  registerDialogHandlers();
  registerFileHandlers();
  registerWorkspaceHandlers();
  registerExportHandlers();
  registerSystemOpen();
  void openFromSystem(filePathFromArgs(process.argv));

  app.on('second-instance', (_event, commandLine) => {
    focusOrCreateWindow();
    void openFromSystem(filePathFromArgs(commandLine));
  });

  app.whenReady().then(() => {
    // Groups the taskbar icon and file associations under the installed app
    app.setAppUserModelId('com.lumina.app');
    createWindow();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });

  app.on('window-all-closed', () => {
    resetSystemOpen();
    if (process.platform !== 'darwin') app.quit();
  });
}
