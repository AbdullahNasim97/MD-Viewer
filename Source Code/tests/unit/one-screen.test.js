import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ROOT } from '../helpers/app.mjs';

const LIMIT = 100;

test(`every source file fits on one screen (${LIMIT} lines)`, () => {
  const files = ['src', 'electron'].flatMap((folder) =>
    fs.readdirSync(path.join(ROOT, folder), { recursive: true }).map((file) => path.join(folder, String(file)))
  ).filter((file) => /\.(tsx?|css)$/.test(file));
  assert.ok(files.length > 100);
  const tooLong = files.filter((file) => fs.readFileSync(path.join(ROOT, file), 'utf8').trimEnd().split('\n').length > LIMIT);
  assert.deepEqual(tooLong, []);
});
