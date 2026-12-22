import assert from 'node:assert/strict';
import { test } from 'node:test';
import { load } from '../helpers/app.mjs';

const r = await load('src/services/references/index.ts', 'src/utils/completion/index.ts', 'src/utils/imageSource.ts', 'src/utils/documentPaths.ts');
const DETAILS = { key: 'knuth84', title: 'Literate & Loud', authors: 'D. Knuth', year: '1984', venue: 'Computer Journal', volume: '27', issue: '2', pages: '97--111', link: '10.1093/comjnl' };

test('LaTeX entries escape special characters', () => {
  for (const style of ['ieee', 'acm', 'apa7', 'nature', 'elsevier', 'plain']) {
    const entry = r.formatReference(DETAILS, style);
    assert.match(entry, /^\\bibitem\{knuth84\} /);
    assert.match(entry, /Literate \\& Loud/, style);
  }
  assert.match(r.formatReference(DETAILS, 'ieee'), /https:\/\/doi\.org\/10\.1093/);
});

test('empty fields leave no stray punctuation', () => {
  const only = Object.fromEntries(Object.keys(DETAILS).map((k) => [k, '']));
  // Empty cells of a table row are expected
  for (const [style] of r.REFERENCE_STYLES.filter(([id]) => id !== 'table')) {
    assert.doesNotMatch(r.formatReference({ ...only, key: 'k', title: 'T' }, style), /, ,|\(\)|undefined| {2}/, style);
  }
});

test('an added reference is cited and found again', () => {
  for (const [style, content] of [['ieee', 'A\n\\end{document}'], ['footnote', '# A\n\ntext'], ['table', '# A\n\ntext']]) {
    const entry = r.formatReference(DETAILS, style);
    const result = r.addReference(content, 1, r.formatCitation('knuth84', style), entry, style);
    const name = style === 'ieee' ? 'a.tex' : 'a.md';
    assert.ok(r.findReferences(result.content, name).some((ref) => ref.key === 'knuth84'), style);
  }
});

test('completion offers labels, citations and commands', () => {
  const text = '\\label{eq:one} \\bibitem{knuth} \\ref{';
  assert.ok(r.findCompletions(text, text.length, true).items.some((i) => i.label.includes('eq:one')));
  const cite = '\\bibitem{knuth} \\cite{kn';
  assert.ok(r.findCompletions(cite, cite.length, true).items.some((i) => i.label.includes('knuth')));
  assert.match(r.findCompletions('\\sec', 4, true).items[0].label, /^\\?sec/);
  assert.equal(r.findCompletions('plain words', 11, true), null);
});

test('image paths are relative to the document', () => {
  assert.equal(r.relativePath('C:\\docs\\a.md', 'C:\\docs\\img\\x.png'), 'img/x.png');
  assert.equal(r.relativePath('C:\\docs\\sub\\a.md', 'C:\\docs\\x.png'), '../x.png');
  assert.equal(r.relativePath('C:\\docs\\a.md', 'D:\\x.png'), 'D:/x.png');
});
