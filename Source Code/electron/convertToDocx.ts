import { utilityProcess } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'docxProcess.js');

export function convertToDocx(html: string, title: string): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const child = utilityProcess.fork(SCRIPT, [], { serviceName: 'Lumina Word export' });
    child.once('message', ({ docx, error }: { docx?: Uint8Array; error?: string }) => {
      if (docx) resolve(docx);
      else reject(new Error(error));
      child.kill();
    });
    // Has no effect once the result has arrived
    child.once('exit', () => reject(new Error('The Word converter stopped unexpectedly.')));
    child.postMessage({ html, title });
  });
}
