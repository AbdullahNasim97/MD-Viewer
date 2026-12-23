import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const TYPES: Record<string, string> = {
  '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.gif': 'gif', '.webp': 'webp', '.svg': 'svg+xml', '.bmp': 'bmp', '.avif': 'avif',
};
const IMAGE_RE = /<img\b[^>]*?\ssrc="([^"]*)"[^>]*>/gi;
/** The formats the Word converter can store; anything else makes it fail */
const WORD_RE = /^data:image\/(?:png|jpe?g|gif|bmp);base64,/i;

async function toDataUrl(src: string): Promise<string | null> {
  if (!src.startsWith('file:')) return null;
  try {
    const file = fileURLToPath(src.replace(/&amp;/g, '&'));
    const type = TYPES[path.extname(file).toLowerCase()];
    return type ? `data:image/${type};base64,${(await fs.promises.readFile(file)).toString('base64')}` : null;
  } catch {
    return null; // Missing or unreadable: the export keeps going without it
  }
}

/** Puts local images inside an exported page, so it still shows them on another computer */
export async function embedImages(html: string, target: 'html' | 'word'): Promise<string> {
  const images = await Promise.all(
    Array.from(html.matchAll(IMAGE_RE), async ([tag, src]) => {
      const data = await toDataUrl(src);
      const embedded = data ? tag.replace(src, () => data) : tag;
      if (target === 'html' || WORD_RE.test(data ?? src)) return embedded;
      return tag.match(/\salt="([^"]*)"/)?.[1] ?? '';
    })
  );
  return html.replace(IMAGE_RE, () => images.shift() ?? '');
}
