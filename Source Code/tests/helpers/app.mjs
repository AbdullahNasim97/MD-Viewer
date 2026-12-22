/** Bundles the app's real source for Node, so tests never check a copy of it */
import { build } from 'esbuild';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const rawText = {
  name: 'raw-text',
  setup(b) {
    b.onResolve({ filter: /\?raw$/ }, ({ path: file, resolveDir }) => ({ path: path.resolve(resolveDir, file.slice(0, -4)), namespace: 'raw' }));
    b.onLoad({ filter: /.*/, namespace: 'raw' }, async ({ path: file }) => ({ contents: await fs.readFile(file, 'utf8'), loader: 'text' }));
    b.onResolve({ filter: /^electron$/ }, () => ({ path: 'electron', namespace: 'stub' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const shell = {}, app = {}, dialog = {}, ipcMain = {}, BrowserWindow = {};' }));
  },
};

const storage = new Map();
globalThis.localStorage ??= {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => void storage.set(key, String(value)),
  removeItem: (key) => void storage.delete(key),
  clear: () => storage.clear(),
};

/** Loads modules by path from "Source Code", merged into one object */
export async function load(...files) {
  const { outputFiles } = await build({
    stdin: { contents: files.map((file) => `export * from './${file}';`).join('\n'), resolveDir: ROOT },
    bundle: true, write: false, format: 'esm', platform: 'node', jsx: 'automatic', plugins: [rawText], logLevel: 'error',
    loader: { '.css': 'empty' },
    banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
  });
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'lumina-test-'));
  const file = path.join(folder, 'bundle.mjs');
  await fs.writeFile(file, outputFiles[0].contents);
  try {
    return await import(pathToFileURL(file).href);
  } finally {
    await fs.rm(folder, { recursive: true, force: true });
  }
}
