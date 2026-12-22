import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { load } from '../helpers/app.mjs';

const s = await load('electron/pathGrants.ts', 'electron/navigationGuard.ts', 'electron/textFile.ts', 'src/utils/rehypeSanitizeRaw.ts');
const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'lumina-files-'));
after(() => fs.rm(folder, { recursive: true, force: true }));
const at = (...parts) => path.join(folder, ...parts);

test('files are only reachable once the user has granted them', () => {
  const grants = new s.PathGrants();
  assert.equal(grants.canRead(at('a.md')), false);
  grants.grantFile(at('a.md'));
  assert.ok(grants.canWrite(at('a.md')));
  assert.ok(grants.canRead(at('chapter', 'b.tex')));
  assert.equal(grants.canWrite(at('chapter', 'b.tex')), false);
  assert.equal(grants.canRead(at('secret.env')), false);
  assert.equal(grants.canRead(at('..', 'c.md')), false);
});

test('a folder grant covers its documents but not a way out of it', () => {
  const grants = new s.PathGrants();
  grants.grantFolder(at('book'));
  assert.ok(grants.canWrite(at('book', 'one', 'a.md')));
  assert.equal(grants.canWrite(at('book', '..', 'a.md')), false);
  assert.equal(grants.canWrite(at('bookshelf', 'a.md')), false);
  assert.equal(grants.canWrite(at('book', 'run.bat')), false);
  assert.ok(new s.PathGrants(JSON.parse(JSON.stringify(grants))).canWrite(at('book', 'a.md')));
});

test('only web and mail links leave the app', () => {
  assert.ok(s.isSafeExternalUrl('https://example.com'));
  for (const url of ['file:///C:/a.exe', 'javascript:alert(1)', 'ms-settings:', 'nonsense']) assert.equal(s.isSafeExternalUrl(url), false, url);
});

test('Windows line endings survive a save', async () => {
  await fs.writeFile(at('crlf.md'), 'a\r\nb\r\n');
  const { content } = await s.readTextFile(at('crlf.md'));
  assert.equal(content, 'a\nb\n');
  await s.writeTextFile(at('crlf.md'), 'a\nb\nc\n');
  assert.equal(await fs.readFile(at('crlf.md'), 'utf8'), 'a\r\nb\r\nc\r\n');
});

test('binary files are refused', async () => {
  await fs.writeFile(at('b.md'), Buffer.from([80, 75, 0, 1]));
  await assert.rejects(s.readTextFile(at('b.md')));
});

const element = (tagName, properties = {}, children = []) => ({ type: 'element', tagName, properties, children });
const clean = (...children) => {
  const tree = { type: 'root', children };
  s.rehypeSanitizeRaw()(tree);
  return tree.children;
};

test('raw HTML loses scripts, handlers and unsafe links', () => {
  assert.deepEqual(clean(element('script'), element('iframe'), element('p')).map((n) => n.tagName), ['p']);
  const [link] = clean(element('a', { href: 'java\nscript:alert(1)', onClick: 'x', title: 'kept' }));
  assert.deepEqual(link.properties, { title: 'kept' });
  const [image] = clean(element('img', { src: 'a.png', onError: 'x' }));
  assert.deepEqual(image.properties, { src: 'a.png' });
  const [box] = clean(element('div', { style: 'position:fixed;color:red' }));
  assert.equal(box.properties.style.trim(), 'color:red');
  assert.equal(clean(element('form', {}, [element('input', { type: 'text' }), element('b')]))[0].tagName, 'b');
});
