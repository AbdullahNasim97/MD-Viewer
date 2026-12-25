import { dialog, ipcMain } from 'electron';
import fs from 'fs';
import path from 'path';
import type { FolderFileItem, OpenDirectoryResult, ProjectNode } from '../src/types';
import { grantFolder } from './fileHandlers';
import { windowOf } from './mainWindow';

const MAX_DEPTH = 5;
const SKIPPED = new Set(['node_modules', 'dist', 'dist-electron']);
const LISTED_RE = /\.(md|markdown|mdown|mkd|txt|tex|latex|bib|sty|cls|png|jpg|jpeg|svg|pdf)$/i;

const byFolderThenName = (a: ProjectNode, b: ProjectNode) =>
  Number(b.isDirectory) - Number(a.isDirectory) || a.name.localeCompare(b.name, undefined, { numeric: true });

async function scanFolder(baseDir: string, dir = baseDir, depth = 0): Promise<ProjectNode[]> {
  if (depth > MAX_DEPTH) return [];
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });
  const nodes = await Promise.all(
    entries.map(async (entry): Promise<ProjectNode | null> => {
      if (entry.name.startsWith('.') || SKIPPED.has(entry.name)) return null;
      const fullPath = path.join(dir, entry.name);
      const node = {
        name: entry.name,
        path: fullPath,
        relativePath: path.relative(baseDir, fullPath).replace(/\\/g, '/'),
      };
      // One unreadable folder or file should not hide the rest of the project
      try {
        if (entry.isDirectory()) {
          return { ...node, isDirectory: true, children: await scanFolder(baseDir, fullPath, depth + 1) };
        }
        if (!entry.isFile() || !LISTED_RE.test(entry.name)) return null;
        const { size, mtimeMs } = await fs.promises.stat(fullPath);
        return { ...node, isDirectory: false, size, mtime: mtimeMs };
      } catch {
        return null;
      }
    })
  );
  return nodes.filter((node): node is ProjectNode => node !== null).sort(byFolderThenName);
}

const flattenFiles = (nodes: ProjectNode[]): FolderFileItem[] =>
  nodes.flatMap((node) =>
    node.isDirectory
      ? flattenFiles(node.children ?? [])
      : [{ name: node.name, path: node.path, size: node.size ?? 0, mtime: node.mtime ?? 0 }]
  );

export function registerWorkspaceHandlers() {
  ipcMain.handle('dialog:openDirectory', async (event): Promise<OpenDirectoryResult | null> => {
    const win = windowOf(event);
    if (!win) return null;
    const { canceled, filePaths } = await dialog.showOpenDialog(win, {
      title: 'Open Project Workspace Folder',
      properties: ['openDirectory'],
    });
    if (canceled || filePaths.length === 0) return null;

    event.sender.send('workspace:reading');
    const folderPath = filePaths[0];
    const folderName = path.basename(folderPath) || folderPath;
    try {
      const tree = await scanFolder(folderPath);
      grantFolder(folderPath);
      return { folderPath, folderName, files: flattenFiles(tree), tree };
    } catch (err: any) {
      return { folderPath, folderName, files: [], error: err.message };
    }
  });
}
