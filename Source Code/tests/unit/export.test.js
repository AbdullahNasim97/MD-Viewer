import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { load } from '../helpers/app.mjs';

const { embedImages } = await load('electron/embedImages.ts');
const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'lumina-images-'));
after(() => fs.rm(folder, { recursive: true, force: true }));
const file = path.join(folder, 'my pic.png');
await fs.writeFile(file, 'png');
const url = pathToFileURL(file).href;

test('local images are stored in the exported page', async () => {
  assert.equal(await embedImages(`<p><img alt="a" src="${url}" width="5"></p>`, 'html'), '<p><img alt="a" src="data:image/png;base64,cG5n" width="5"></p>');
});

test('files that are not images are never read', async () => {
  const secret = path.join(folder, 'notes.txt');
  await fs.writeFile(secret, 'secret');
  const html = `<img src="${pathToFileURL(secret).href}">`;
  assert.equal(await embedImages(html, 'html'), html);
});

test('Word gets the description of an image it cannot store', async () => {
  const html = `<img src="${url}" alt="one"><img src="https://example.com/a.png" alt="two"><img src="file:///C:/missing.png" alt="three">`;
  assert.equal(await embedImages(html, 'word'), '<img src="data:image/png;base64,cG5n" alt="one">twothree');
});
