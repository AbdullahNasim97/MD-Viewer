/**
 * Pure client-side PKZip generator (Store mode 0, 100% compatible with Windows Explorer, macOS, Linux, 7-Zip).
 * Zero external npm dependencies required.
 */

export interface ZipFileEntry {
  name: string;
  data: Uint8Array | string;
}

// Precomputed CRC32 lookup table
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c;
}

function calculateCRC32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function createZipArchive(files: ZipFileEntry[]): Uint8Array {
  const textEncoder = new TextEncoder();
  const fileParts: {
    nameBytes: Uint8Array;
    dataBytes: Uint8Array;
    crc: number;
    offset: number;
  }[] = [];

  let currentOffset = 0;
  const localHeadersAndData: Uint8Array[] = [];

  // 1. Process each file and construct Local File Headers
  for (const file of files) {
    const nameBytes = textEncoder.encode(file.name);
    const dataBytes =
      typeof file.data === 'string' ? textEncoder.encode(file.data) : file.data;
    const crc = calculateCRC32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const view = new DataView(localHeader.buffer);

    // Signature 0x04034b50 (PK\x03\x04)
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true); // Version needed to extract (2.0)
    view.setUint16(6, 0, true); // General purpose bit flag
    view.setUint16(8, 0, true); // Compression method (0 = Store / uncompressed)
    view.setUint16(10, 0, true); // Last mod file time
    view.setUint16(12, 0, true); // Last mod file date
    view.setUint32(14, crc, true); // CRC-32
    view.setUint32(18, dataBytes.length, true); // Compressed size
    view.setUint32(22, dataBytes.length, true); // Uncompressed size
    view.setUint16(26, nameBytes.length, true); // File name length
    view.setUint16(28, 0, true); // Extra field length
    localHeader.set(nameBytes, 30);

    fileParts.push({
      nameBytes,
      dataBytes,
      crc,
      offset: currentOffset,
    });

    localHeadersAndData.push(localHeader, dataBytes);
    currentOffset += localHeader.length + dataBytes.length;
  }

  // 2. Central Directory records
  const centralDirStartOffset = currentOffset;
  const centralDirHeaders: Uint8Array[] = [];
  let centralDirSize = 0;

  for (const part of fileParts) {
    const cdHeader = new Uint8Array(46 + part.nameBytes.length);
    const view = new DataView(cdHeader.buffer);

    // Signature 0x02014b50 (PK\x01\x02)
    view.setUint32(0, 0x02014b50, true);
    view.setUint16(4, 20, true); // Version made by
    view.setUint16(6, 20, true); // Version needed to extract
    view.setUint16(8, 0, true); // Bit flag
    view.setUint16(10, 0, true); // Compression method (0 = Store)
    view.setUint16(12, 0, true); // File time
    view.setUint16(14, 0, true); // File date
    view.setUint32(16, part.crc, true); // CRC-32
    view.setUint32(20, part.dataBytes.length, true); // Compressed size
    view.setUint32(24, part.dataBytes.length, true); // Uncompressed size
    view.setUint16(28, part.nameBytes.length, true); // File name length
    view.setUint16(30, 0, true); // Extra field length
    view.setUint16(32, 0, true); // File comment length
    view.setUint16(34, 0, true); // Disk number start
    view.setUint16(36, 0, true); // Internal file attributes
    view.setUint32(38, 0, true); // External file attributes
    view.setUint32(42, part.offset, true); // Relative offset of local header
    cdHeader.set(part.nameBytes, 46);

    centralDirHeaders.push(cdHeader);
    centralDirSize += cdHeader.length;
  }

  // 3. End of Central Directory Record (EOCD)
  const eocd = new Uint8Array(22);
  const eocdView = new DataView(eocd.buffer);
  // Signature 0x06054b50 (PK\x05\x06)
  eocdView.setUint32(0, 0x06054b50, true);
  eocdView.setUint16(4, 0, true); // Number of this disk
  eocdView.setUint16(6, 0, true); // Disk where central directory starts
  eocdView.setUint16(8, fileParts.length, true); // Total entries on this disk
  eocdView.setUint16(10, fileParts.length, true); // Total entries
  eocdView.setUint32(12, centralDirSize, true); // Size of central directory
  eocdView.setUint32(16, centralDirStartOffset, true); // Offset of start of central directory
  eocdView.setUint16(20, 0, true); // Comment length

  // 4. Concatenate all buffers into single Uint8Array
  const totalLength = currentOffset + centralDirSize + eocd.length;
  const finalZip = new Uint8Array(totalLength);

  let writePos = 0;
  for (const chunk of localHeadersAndData) {
    finalZip.set(chunk, writePos);
    writePos += chunk.length;
  }
  for (const chunk of centralDirHeaders) {
    finalZip.set(chunk, writePos);
    writePos += chunk.length;
  }
  finalZip.set(eocd, writePos);

  return finalZip;
}

export function downloadZipFile(filename: string, files: ZipFileEntry[]) {
  const zipBytes = createZipArchive(files);
  // createZipArchive allocates plain ArrayBuffers, never SharedArrayBuffers
  const blob = new Blob([zipBytes as Uint8Array<ArrayBuffer>], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.zip') ? filename : `${filename}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
