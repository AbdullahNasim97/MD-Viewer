import fs from 'fs';
import path from 'path';

const crlfFiles = new Set<string>();

/**
 * Reads a text document with LF line endings (what the editor works with) and
 * remembers files that use CRLF so saving keeps their original endings.
 */
export async function readTextFile(filePath: string) {
  const buffer = await fs.promises.readFile(filePath);
  if (buffer.subarray(0, 8000).includes(0)) {
    throw new Error('This is not a text document, so it cannot be opened in the editor.');
  }
  const raw = buffer.toString('utf-8');
  if (/\r\n/.test(raw)) crlfFiles.add(path.resolve(filePath));
  else crlfFiles.delete(path.resolve(filePath));
  return { path: filePath, name: path.basename(filePath), content: raw.replace(/\r\n?/g, '\n') };
}

export async function writeTextFile(filePath: string, content: string) {
  const useCrlf = crlfFiles.has(path.resolve(filePath));
  const data = useCrlf ? content.replace(/\r?\n/g, '\r\n') : content;
  await fs.promises.writeFile(filePath, data, 'utf-8');
  return { success: true as const, path: filePath, name: path.basename(filePath) };
}
