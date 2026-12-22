import { crc32 } from './crc32';
import { downloadBlob } from './downloadFile';

export interface ZipFileEntry {
  name: string;
  data: Uint8Array | string;
}

const VERSION = 20; // ZIP 2.0
const UTF8_NAMES = 0x0800;
const JAN_1980 = 0x0021; // The first date a ZIP file can hold

/** Writes little-endian fields: [value, bytes] */
function record(fields: [value: number, bytes: 2 | 4][], ...tail: Uint8Array[]): Uint8Array {
  const headerSize = fields.reduce((size, [, bytes]) => size + bytes, 0);
  const out = new Uint8Array(headerSize + tail.reduce((size, part) => size + part.length, 0));
  const view = new DataView(out.buffer);
  let at = 0;
  for (const [value, bytes] of fields) {
    if (bytes === 2) view.setUint16(at, value, true);
    else view.setUint32(at, value, true);
    at += bytes;
  }
  for (const part of tail) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/** Builds a ZIP file without compression, which every system can open */
export function createZipArchive(files: ZipFileEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const locals: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = typeof file.data === 'string' ? encoder.encode(file.data) : file.data;
    // Shared by both headers: version, flags, method, time, date, checksum, sizes, name and extra length
    const common: [number, 2 | 4][] = [
      [VERSION, 2], [UTF8_NAMES, 2], [0, 2], [0, 2], [JAN_1980, 2], [crc32(data), 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2],
    ];
    const local = record([[0x04034b50, 4], ...common], name, data);
    // Then comment length, disk, attributes, and where the file starts
    directory.push(record([[0x02014b50, 4], [VERSION, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]], name));
    locals.push(local);
    offset += local.length;
  }

  const directorySize = directory.reduce((size, part) => size + part.length, 0);
  const end: [number, 2 | 4][] = [[0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [directorySize, 4], [offset, 4], [0, 2]];
  return record([], ...locals, ...directory, record(end));
}

export function downloadZipFile(name: string, files: ZipFileEntry[]) {
  const archive = createZipArchive(files) as Uint8Array<ArrayBuffer>;
  downloadBlob(name.endsWith('.zip') ? name : `${name}.zip`, new Blob([archive], { type: 'application/zip' }));
}
