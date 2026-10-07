import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

process.on('uncaughtException', (err) => {
  console.error('[MAIN] UNCAUGHT EXCEPTION:', err);
});
process.on('unhandledRejection', (reason) => {
  console.error('[MAIN] UNHANDLED REJECTION:', reason);
});

// Single instance lock
const gotTheLock = app.requestSingleInstanceLock();
console.log('[MAIN] gotTheLock:', gotTheLock);

let mainWindow: BrowserWindow | null = null;
let fileToOpenOnStartup: string | null = null;

function extractFilePathFromArgs(args: string[]): string | null {
  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--') || arg.startsWith('-')) continue;
    if (arg.endsWith('electron.exe') || arg.endsWith('main.js') || arg === '.') continue;
    try {
      if (fs.existsSync(arg) && fs.statSync(arg).isFile()) {
        return path.resolve(arg);
      }
    } catch {}
  }
  return null;
}

fileToOpenOnStartup = extractFilePathFromArgs(process.argv);

if (!gotTheLock) {
  console.log('[MAIN] Quitting: another instance already has the single instance lock.');
  app.quit();
} else {
  app.on('second-instance', (_event, commandLine) => {
    console.log('[MAIN] second-instance fired');
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();

      const newFilePath = extractFilePathFromArgs(commandLine);
      if (newFilePath) {
        openFileInRenderer(newFilePath);
      }
    } else {
      createWindow();
      const newFilePath = extractFilePathFromArgs(commandLine);
      if (newFilePath) {
        fileToOpenOnStartup = newFilePath;
      }
    }
  });

  app.whenReady().then(() => {
    console.log('[MAIN] app.whenReady() fired');
    // Explicit AppUserModelId for Windows Taskbar pinning and proper icon association
    app.setAppUserModelId('com.lumina.app');
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

function createWindow() {
  // Resolve icon path: .ico for Windows or high-resolution PNG
  let appIcon: string | undefined;
  const icoCandidate = path.join(__dirname, '../build/icon.ico');
  const pngDistCandidate = path.join(__dirname, '../dist/logo.png');
  const pngPublicCandidate = path.join(__dirname, '../public/logo.png');

  if (fs.existsSync(icoCandidate)) {
    appIcon = icoCandidate;
  } else if (fs.existsSync(pngDistCandidate)) {
    appIcon = pngDistCandidate;
  } else if (fs.existsSync(pngPublicCandidate)) {
    appIcon = pngPublicCandidate;
  }

  const preloadCandidates = [
    path.join(__dirname, 'preload.cjs'),
    path.join(__dirname, 'preload.mjs'),
    path.join(__dirname, 'preload.js'),
  ];
  const preloadPath = preloadCandidates.find((p) => fs.existsSync(p)) || path.join(__dirname, 'preload.js');

  console.log('[MAIN] creating window. preloadPath:', preloadPath);
  try {
    mainWindow = new BrowserWindow({
      width: 1320,
      height: 860,
      minWidth: 850,
      minHeight: 580,
      backgroundColor: '#121417',
      frame: false, // Clean modern frameless window with custom integrated titlebar
      titleBarStyle: 'hidden',
      title: 'Lumina',
      icon: appIcon,
      webPreferences: {
        preload: preloadPath,
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: false,
      },
    });

    console.log('[MAIN] BrowserWindow created, id:', mainWindow.id);

    // PREVENT BLANK SCREEN BUG ON EXTERNAL LINK NAVIGATION
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (url.startsWith('http:') || url.startsWith('https:') || url.startsWith('mailto:')) {
        shell.openExternal(url);
        return { action: 'deny' };
      }
      return { action: 'allow' };
    });

    mainWindow.webContents.on('will-navigate', (event, url) => {
      if (url !== mainWindow?.webContents.getURL()) {
        event.preventDefault();
        shell.openExternal(url);
      }
    });

    mainWindow.webContents.on('did-finish-load', () => {
      console.log('[MAIN] did-finish-load successfully loaded');
      if (fileToOpenOnStartup) {
        openFileInRenderer(fileToOpenOnStartup);
        fileToOpenOnStartup = null;
      }
    });

    mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL) => {
      console.error('[MAIN] did-fail-load:', errorCode, errorDescription, validatedURL);
    });

    if (process.env.VITE_DEV_SERVER_URL) {
      console.log('[MAIN] loadURL:', process.env.VITE_DEV_SERVER_URL);
      mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    } else {
      console.log('[MAIN] loadFile index.html');
      mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
  } catch (err) {
    console.error('[MAIN] Exception creating window:', err);
  }
  if (!mainWindow) return;

  mainWindow.on('maximize', () => {
    mainWindow?.webContents.send('window:maximized-change', true);
  });

  mainWindow.on('unmaximize', () => {
    mainWindow?.webContents.send('window:maximized-change', false);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function openFileInRenderer(filePath: string) {
  if (!mainWindow) return;
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const name = path.basename(filePath);
    mainWindow.webContents.send('file:opened-from-system', {
      path: filePath,
      name,
      content,
    });
  } catch (err) {
    console.error('Failed to read file:', filePath, err);
  }
}

// --- Window Controls IPC ---
ipcMain.handle('window:minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender) || mainWindow;
  win?.minimize();
});

ipcMain.handle('window:maximize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender) || mainWindow;
  if (!win) return;
  if (win.isMaximized()) {
    win.unmaximize();
  } else {
    win.maximize();
  }
});

ipcMain.handle('window:close', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender) || mainWindow;
  win?.close();
});

ipcMain.handle('window:isMaximized', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender) || mainWindow;
  return win ? win.isMaximized() : false;
});


// Helper for recursive directory tree scanning for LaTeX & Markdown projects
interface ProjectNode {
  name: string;
  path: string;
  relativePath: string;
  isDirectory: boolean;
  size?: number;
  mtime?: number;
  children?: ProjectNode[];
}

function scanProjectTree(baseDir: string, currentDir = baseDir, depth = 0): ProjectNode[] {
  if (depth > 5) return [];
  const nodes: ProjectNode[] = [];
  try {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'dist-electron') {
        continue;
      }
      const fullPath = path.join(currentDir, entry.name);
      const relativePath = path.relative(baseDir, fullPath).replace(/\\/g, '/');

      if (entry.isDirectory()) {
        const children = scanProjectTree(baseDir, fullPath, depth + 1);
        nodes.push({
          name: entry.name,
          path: fullPath,
          relativePath,
          isDirectory: true,
          children,
        });
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (/\.(md|markdown|mdown|mkd|txt|tex|latex|bib|sty|cls|png|jpg|jpeg|svg|pdf)$/i.test(entry.name)) {
          const stats = fs.statSync(fullPath);
          nodes.push({
            name: entry.name,
            path: fullPath,
            relativePath,
            isDirectory: false,
            size: stats.size,
            mtime: stats.mtimeMs,
          });
        }
      }
    }
  } catch (err) {
    console.error('scanProjectTree error:', err);
  }
  return nodes.sort((a, b) => {
    if (a.isDirectory && !b.isDirectory) return -1;
    if (!a.isDirectory && b.isDirectory) return 1;
    return a.name.localeCompare(b.name);
  });
}

// --- File Dialog IPC Handlers ---
ipcMain.handle('dialog:openFile', async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender) || mainWindow;
  if (!win) return null;
  try {
    win.focus();
  } catch {}
  const { canceled, filePaths } = await dialog.showOpenDialog(win, {
    title: 'Open Document (Markdown or LaTeX)',
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'All Supported Documents', extensions: ['md', 'markdown', 'mdown', 'mkd', 'txt', 'tex', 'latex', 'bib', 'sty', 'cls'] },
      { name: 'LaTeX Documents', extensions: ['tex', 'latex', 'bib', 'sty', 'cls'] },
      { name: 'Markdown Documents', extensions: ['md', 'markdown', 'mdown', 'mkd', 'txt'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (canceled || filePaths.length === 0) return null;

  return filePaths
    .map((filePath) => {
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const name = path.basename(filePath);
        return { path: filePath, name, content };
      } catch (err) {
        console.error('Failed to read file:', filePath, err);
        return null;
      }
    })
    .filter((f): f is { path: string; name: string; content: string } => f !== null);
});

ipcMain.handle('dialog:openDirectory', async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender) || mainWindow;
  if (!win) return null;
  try {
    win.focus();
  } catch {}
  const { canceled, filePaths } = await dialog.showOpenDialog(win, {
    title: 'Open Project Workspace Folder',
    properties: ['openDirectory'],
  });

  if (canceled || filePaths.length === 0) return null;

  const folderPath = filePaths[0];
  try {
    const tree = scanProjectTree(folderPath);
    const flatFiles: Array<{ name: string; path: string; size: number; mtime: number }> = [];

    function collectFiles(nodes: ProjectNode[]) {
      for (const node of nodes) {
        if (!node.isDirectory && node.size !== undefined) {
          flatFiles.push({
            name: node.name,
            path: node.path,
            size: node.size,
            mtime: node.mtime || Date.now(),
          });
        } else if (node.children) {
          collectFiles(node.children);
        }
      }
    }
    collectFiles(tree);

    return {
      folderPath,
      folderName: path.basename(folderPath),
      files: flatFiles,
      tree,
    };
  } catch (err: any) {
    return { error: err.message };
  }
});

ipcMain.handle('file:read', async (_event, filePath: string) => {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const name = path.basename(filePath);
    return { path: filePath, name, content, success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('file:save', async (_event, { filePath, content }: { filePath?: string; content: string }) => {
  if (!mainWindow) return { success: false };

  let targetPath = filePath;
  if (!targetPath) {
    const { canceled, filePath: selectedPath } = await dialog.showSaveDialog(mainWindow, {
      title: 'Save Document',
      defaultPath: 'document.md',
      filters: [
        { name: 'Markdown Document (*.md)', extensions: ['md'] },
        { name: 'LaTeX Document (*.tex)', extensions: ['tex'] },
        { name: 'All Files (*.*)', extensions: ['*'] },
      ],
    });
    if (canceled || !selectedPath) return { success: false, canceled: true };
    targetPath = selectedPath;
  }

  try {
    await fs.promises.writeFile(targetPath, content, 'utf-8');
    return {
      success: true,
      path: targetPath,
      name: path.basename(targetPath),
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('file:saveAs', async (_event, { defaultName, content }: { defaultName: string; content: string }) => {
  if (!mainWindow) return { success: false };

  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Save As Markdown File',
    defaultPath: defaultName || 'document.md',
    filters: [
      { name: 'Markdown Document', extensions: ['md'] },
      { name: 'Text File', extensions: ['txt'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (canceled || !filePath) return { success: false, canceled: true };

  try {
    await fs.promises.writeFile(filePath, content, 'utf-8');
    return {
      success: true,
      path: filePath,
      name: path.basename(filePath),
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('dialog:exportPdf', async () => {
  if (!mainWindow) return { success: false };

  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Export to PDF',
    defaultPath: 'document.pdf',
    filters: [{ name: 'PDF Document', extensions: ['pdf'] }],
  });

  if (canceled || !filePath) return { success: false, canceled: true };

  try {
    const data = await mainWindow.webContents.printToPDF({
      printBackground: true,
      pageSize: 'A4',
      margins: { top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 },
    });
    await fs.promises.writeFile(filePath, data);
    return { success: true, path: filePath };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('dialog:exportHtml', async (_event, { htmlContent, defaultName }: { htmlContent: string; defaultName: string }) => {
  if (!mainWindow) return { success: false };

  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Export HTML File',
    defaultPath: (defaultName ? defaultName.replace(/\.md$/, '') : 'document') + '.html',
    filters: [{ name: 'HTML Document', extensions: ['html', 'htm'] }],
  });

  if (canceled || !filePath) return { success: false, canceled: true };

  try {
    await fs.promises.writeFile(filePath, htmlContent, 'utf-8');
    return { success: true, path: filePath };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('dialog:exportDocx', async (_event, { htmlContent, defaultName }: { htmlContent: string; defaultName: string }) => {
  if (!mainWindow) return { success: false };

  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Export to Word Document (.docx)',
    defaultPath: (defaultName ? defaultName.replace(/\.md$/, '') : 'document') + '.docx',
    filters: [
      { name: 'Microsoft Word Document', extensions: ['docx'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (canceled || !filePath) return { success: false, canceled: true };

  try {
    const htmlToDocxModule = await import('html-to-docx');
    const HTMLtoDOCX = (htmlToDocxModule as any).default || htmlToDocxModule;
    const docxBuffer = await HTMLtoDOCX(htmlContent, null, {
      table: { row: { cantSplit: true } },
      footer: true,
      pageNumber: true,
      title: defaultName ? defaultName.replace(/\.md$/, '') : 'Document',
    });
    await fs.promises.writeFile(filePath, Buffer.from(docxBuffer as any));
    return { success: true, path: filePath };
  } catch (err: any) {
    console.error('Failed to export DOCX:', err);
    return { success: false, error: err.message };
  }
});

ipcMain.handle('app:setTitle', (_event, title: string) => {
  if (mainWindow) {
    mainWindow.setTitle(`${title} - LuminaMD`);
  }
});

ipcMain.handle('shell:showItemInFolder', async (_event, filePath: string) => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      shell.showItemInFolder(filePath);
      return { success: true };
    }
    return { success: false, error: 'File does not exist on disk' };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('shell:openExternal', async (_event, url: string) => {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      await shell.openExternal(url);
      return { success: true };
    }
    return { success: false, error: 'Protocol blocked for security reasons.' };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
