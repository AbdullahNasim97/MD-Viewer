import assert from 'node:assert/strict';
import { test } from 'node:test';
import { load } from '../helpers/app.mjs';

const w = await load(
  'src/hooks/documentTabs/tabOperations.ts', 'src/hooks/documentTabs/tabSession.ts', 'src/services/keybindings/index.ts',
  'src/utils/markdownStructure.ts', 'src/utils/zipUtils.ts', 'src/templates/customTemplates.ts'
);
const tab = (id, extra = {}) => ({ id, name: `${id}.md`, content: id, isDirty: false, ...extra });
const key = (code, keyName, extra = {}) => ({ code, key: keyName, ctrlKey: false, shiftKey: false, altKey: false, metaKey: false, ...extra });

test('opening a file twice never loses unsaved edits', () => {
  const tabs = [tab('a', { path: 'C:\\a.md', content: 'edited', isDirty: true })];
  const result = w.openInTabs({ tabs, activeTabId: '' }, { name: 'a.md', path: 'c:/A.md', content: 'on disk' });
  assert.equal(result.tabs.length, 1);
  assert.equal(result.tabs[0].content, 'edited');
  assert.equal(result.activeTabId, 'a');
});

test('closing the active tab moves to its neighbour', () => {
  const tabs = [tab('a'), tab('b'), tab('c')];
  assert.equal(w.removeTabs({ tabs, activeTabId: 'b' }, ['b']).activeTabId, 'c');
  assert.equal(w.removeTabs({ tabs, activeTabId: 'c' }, ['c']).activeTabId, 'b');
  assert.equal(w.removeTabs({ tabs, activeTabId: 'a' }, ['a', 'b', 'c']).activeTabId, '');
});

test('a tab edited during a save stays unsaved', () => {
  const [result] = w.markSaved([tab('a', { content: 'new', isDirty: true })], 'a', { content: 'old' });
  assert.equal(result.isDirty, true);
});

test('the session is restored', () => {
  w.saveSession([tab('a'), tab('b')], 'b');
  const tabs = w.loadTabs();
  assert.deepEqual(tabs.map((t) => t.id), ['a', 'b']);
  assert.equal(w.loadActiveTabId(tabs), 'b');
});

test('every shortcut has a command and none collide', () => {
  const ids = new Set(w.commandRegistry.getAllCommands?.().map((c) => c.id) ?? []);
  assert.ok(ids.size > 20);
  const seen = new Set();
  for (const binding of w.DEFAULT_KEYBINDINGS) {
    assert.ok(ids.has(binding.commandId), binding.commandId);
    const slot = `${binding.keyChord}|${binding.when ?? ''}`;
    assert.ok(!seen.has(slot), slot);
    seen.add(slot);
  }
});

test('two-key shortcuts complete on the second key', () => {
  const machine = new w.ChordStateMachine();
  assert.equal(machine.processEvent(key('KeyK', 'k', { ctrlKey: true })).isComplete, false);
  const second = machine.processEvent(key('KeyS', 's', { ctrlKey: true }));
  assert.equal(second.fullChord, w.normalizeChord('Ctrl+K Ctrl+S'));
  machine.reset();
});

test('heading IDs are unique and ignore code blocks', () => {
  const headings = w.extractMarkdownHeadings('# One\n\n```\n# not one\n```\n\n# One\n\n## Zwölf Äpfel');
  assert.deepEqual(headings.map((h) => h.id), ['one', 'one-1', 'zwölf-äpfel']);
});

test('ZIP files hold the right names, sizes and checksum', () => {
  const zip = Buffer.from(w.createZipArchive([{ name: 'a.txt', data: '123456789' }, { name: 'b.txt', data: '' }]));
  assert.equal(zip.readUInt32LE(0), 0x04034b50);
  assert.equal(zip.readUInt32LE(14), 0xcbf43926);
  const end = zip.length - 22;
  assert.equal(zip.readUInt32LE(end), 0x06054b50);
  assert.equal(zip.readUInt16LE(end + 10), 2);
  assert.equal(zip.readUInt32LE(zip.readUInt32LE(end + 16)), 0x02014b50);
});

test('saved templates can be listed and deleted', () => {
  const { id } = w.saveCustomTemplate('Letter.tex', '\\documentclass{letter}', true);
  assert.equal(w.getCustomTemplates().length, 1);
  w.deleteCustomTemplate(id);
  assert.equal(w.getCustomTemplates().length, 0);
});
