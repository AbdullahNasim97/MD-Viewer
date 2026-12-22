import { toFileUrl } from './documentPaths';

/** Path from a document to a file, or the full path when they are on different drives */
export function relativePath(documentPath: string, filePath: string): string {
  const from = documentPath.split(/[\\/]/).slice(0, -1);
  const to = filePath.split(/[\\/]/);
  let shared = 0;
  while (shared < from.length && shared < to.length - 1 && from[shared].toLowerCase() === to[shared].toLowerCase()) shared++;
  if (shared === 0) return filePath.replace(/\\/g, '/');
  return [...from.slice(shared).map(() => '..'), ...to.slice(shared)].join('/');
}

export interface ImageSource {
  /** What is written in the document */
  address: string;
  /** What the dialog can show */
  preview: string;
}

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Links to the image on disk; only a browser, which hides the path, embeds it in the document */
export async function describeImage(file: File, documentPath?: string): Promise<ImageSource> {
  const path = window.electronAPI?.getPathForFile(file);
  if (!path) {
    const data = await readAsDataUrl(file);
    return { address: data, preview: data };
  }
  return { address: documentPath ? relativePath(documentPath, path) : path.replace(/\\/g, '/'), preview: toFileUrl(path) };
}
