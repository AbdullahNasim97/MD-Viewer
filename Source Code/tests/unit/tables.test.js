import assert from 'node:assert/strict';
import { test } from 'node:test';
import { load } from '../helpers/app.mjs';

const t = await load('src/services/tables/markdownTable.ts', 'src/services/tables/latexTable.ts', 'src/services/tables/newTable.ts');

const MD = 'before\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |\n\nafter';
const TEX = '\\begin{tabular}{|l|c|}\n\\hline\nA & B \\\\\n\\hline\n1 & 2 \\\\\n\\end{tabular}';
const md = (at, text = MD) => t.markdownTableAt(text, text.indexOf(at));
const tex = (at) => t.latexTableAt(TEX, TEX.indexOf(at));

test('finds a table only inside one', () => {
  assert.equal(md('before'), null);
  assert.equal(md('after'), null);
  assert.equal(t.latexTableAt(TEX, 2), null);
  assert.equal(t.markdownTableAt('a | b', 2), null);
});

test('edits Markdown rows and columns', () => {
  assert.match(md('1').insertRow('after'), /\| 1 \| 2 \|\n\|\s+\|\s+\|\n\| 3 \| 4 \|/);
  assert.equal(md('1').deleteRow(), MD.replace('| 1 | 2 |\n', ''));
  assert.equal(md('A').deleteRow(), null);
  assert.match(md('2').deleteColumn(), /\| A \|\n\| --- \|\n\| 1 \|\n\| 3 \|/);
  assert.match(md('2').align('right'), /\| --- \| ---: \|/);
  assert.match(md('A').insertRow('before'), /\| --- \| --- \|\n\|\s+\|\s+\|\n\| 1/);
});

test('escaped pipes and pipes in code stay inside their cell', () => {
  const text = '| A | B |\n| --- | --- |\n| a \\| b | `x|y` |';
  assert.match(t.markdownTableAt(text, text.length - 3).align('center'), /\| a \\\| b \| `x\|y` \|$/);
});

test('edits LaTeX tables and keeps rules', () => {
  const wider = tex('1').insertColumn('after');
  assert.match(wider, /\{\|lc\|c\|\}/);
  assert.equal((wider.match(/\\hline/g) ?? []).length, 2);
  assert.doesNotMatch(tex('1').deleteRow(), /1 & 2/);
  assert.match(tex('1').align('right'), /\{\|r\|c\|\}/);
});

test('new tables can be edited by the table tools', () => {
  const options = { rows: 2, columns: 3, alignment: 'center', hasHeader: true };
  const markdown = t.newMarkdownTable(options);
  assert.equal(markdown.split('\n').length, 4);
  assert.ok(t.markdownTableAt(markdown, 3));
  const latex = t.newLatexTable(options);
  assert.match(latex, /\{ccc\}/);
  assert.ok(t.latexTableAt(latex, latex.indexOf('Cell 1.1')));
});
