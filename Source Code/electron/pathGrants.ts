import path from 'path';

const DOCUMENT_EXT_RE = /\.(md|markdown|mdown|mkd|txt|tex|latex|bib|sty|cls)$/i;

export const isDocumentFile = (filePath: string) => DOCUMENT_EXT_RE.test(filePath);

const normalize = (p: string) => {
  const resolved = path.resolve(p);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
};

const isInside = (folder: string, target: string) => {
  const relative = path.relative(folder, target);
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative);
};

/**
 * Paths the user has handed to the app through a dialog, a drop, a workspace
 * folder or the OS. The renderer can only read and write what is granted here.
 */
export class PathGrants {
  private files: Set<string>;
  private folders: Set<string>;

  constructor(saved: { files?: string[]; folders?: string[] } = {}) {
    this.files = new Set((saved.files ?? []).map(normalize));
    this.folders = new Set((saved.folders ?? []).map(normalize));
  }

  grantFile(filePath: string) {
    const key = normalize(filePath);
    this.files.delete(key); // re-insert so the newest grants survive trimming
    this.files.add(key);
  }

  grantFolder(folderPath: string) {
    const key = normalize(folderPath);
    this.folders.delete(key);
    this.folders.add(key);
  }

  /** Granted files, documents in a granted folder, and documents beside or below a granted file */
  canRead(filePath: string): boolean {
    if (this.canWrite(filePath)) return true;
    if (!isDocumentFile(filePath)) return false;
    const target = normalize(filePath);
    return [...this.files].some((file) => isInside(path.dirname(file), target));
  }

  canWrite(filePath: string): boolean {
    const target = normalize(filePath);
    if (this.files.has(target)) return true;
    return isDocumentFile(filePath) && [...this.folders].some((folder) => isInside(folder, target));
  }

  toJSON() {
    return { files: [...this.files].slice(-500), folders: [...this.folders].slice(-50) };
  }
}
