import assert from 'node:assert/strict';
import { test } from 'node:test';
import { load } from '../helpers/app.mjs';

const e = await load('src/services/editing/lineOperations.ts', 'src/services/editing/toggleWrap.ts', 'src/services/editing/typingAssist.ts', 'src/services/editing/blockOperations.ts', 'src/services/editing/insertText.ts');

/** "a [b] c" marks a selection and "a | c" a caret */
function state(marked) {
  if (marked.includes('¦')) return { text: marked.replace('¦', ''), start: marked.indexOf('¦'), end: marked.indexOf('¦') };
  const start = marked.indexOf('«');
  return { text: marked.replace(/[«»]/g, ''), start, end: marked.indexOf('»') - 1 };
}
const show = (s) => s && (s.start === s.end ? `${s.text.slice(0, s.start)}¦${s.text.slice(s.start)}` : `${s.text.slice(0, s.start)}«${s.text.slice(s.start, s.end)}»${s.text.slice(s.end)}`);
const check = (operation, before, after) => assert.equal(show(operation(state(before))), after);

test('deletes lines in the middle and at the end', () => {
  check(e.deleteLines, 'one\ntw¦o\nthree', 'one\n¦three');
  assert.equal(e.deleteLines(state('one\ntw¦o')).text, 'one');
  assert.equal(e.deleteLines(state('on¦ly')).text, '');
});

test('moves lines and keeps the caret on them', () => {
  check(e.moveLines('up'), 'one\ntw¦o', 'tw¦o\none');
  check(e.moveLines('down'), 'o¦ne\ntwo\nthree', 'two\no¦ne\nthree');
  assert.equal(e.moveLines('up')(state('o¦ne\ntwo')), null);
  assert.equal(e.moveLines('down')(state('one\nt¦wo')), null);
});

test('a selection ending at a line start leaves that line alone', () => {
  assert.equal(e.indentLines(state('«one\n»two')).text, '  one\ntwo');
});

test('indent and outdent undo each other', () => {
  const indented = e.indentLines(state('«one\ntwo»'));
  assert.equal(indented.text, '  one\n  two');
  assert.equal(e.outdentLines(indented).text, 'one\ntwo');
});

test('comments toggle on and off in both formats', () => {
  for (const isLatex of [true, false]) {
    const toggle = e.toggleLineComment(isLatex);
    const once = toggle(state('«one\ntwo»'));
    assert.notEqual(once.text, 'one\ntwo');
    assert.equal(toggle(once).text, 'one\ntwo');
  }
});

test('trims trailing whitespace', () => {
  assert.equal(e.trimTrailingWhitespace(state('a  \nb\t¦\nc')).text, 'a\nb\nc');
});

test('inline markers wrap a selection and unwrap it again', () => {
  for (const isLatex of [true, false]) {
    for (const format of ['bold', 'italic', 'strikethrough', 'code', 'underline']) {
      const wrap = e.toggleWrap(...e.inlineMarkers(format, isLatex));
      const once = wrap(state('a «word» here'));
      assert.notEqual(once.text, 'a word here', format);
      assert.equal(wrap(once).text, 'a word here', format);
    }
  }
});

test('italic does not mistake bold markers for its own', () => {
  assert.equal(e.toggleWrap(...e.inlineMarkers('italic', false))(state('**«word»**')).text, '***word***');
});

test('typing closes pairs, steps over closers and wraps selections', () => {
  check(e.typingAssist('{', false), 'a ¦', 'a {¦}');
  check(e.typingAssist('}', false), 'a {¦}', 'a {}¦');
  check(e.typingAssist('(', false), 'a «b»', 'a («b»)');
  assert.equal(e.typingAssist('(', false)(state('¦word')), null);
  assert.equal(e.typingAssist('"', false)(state('5¦')), null);
});

test('headings and lists', () => {
  assert.equal(e.setBlockStyle(2, false)(state('# Ti¦tle')).text, '## Title');
  assert.equal(e.setBlockStyle(2, false)(state('## Ti¦tle')).text, 'Title');
  assert.equal(e.setBlockStyle(1, true)(state('\\subsection{Ti¦tle}')).text, '\\section{Title}');
  assert.equal(e.makeList('ordered', false)(state('«- a\n- b»')).text, '1. a\n2. b');
  assert.match(e.makeList('bullet', true)(state('«a\nb»')).text, /^\\begin\{itemize\}\n {2}\\item a\n {2}\\item b\n\\end\{itemize\}$/);
});

test('inserted blocks get blank lines around them, inline text does not', () => {
  check(e.insertText('| a |\n| - |\n'), 'one¦two', 'one\n\n| a |\n| - |¦\n\ntwo');
  check(e.insertText('\n$$\nx\n$$\n'), '¦', '$$\nx\n$$¦\n\n');
  check(e.insertText('a\nb'), 'one\n\n¦\n\ntwo', 'one\n\na\nb¦\n\ntwo');
  check(e.insertText('$x$'), 'one «two»', 'one $x$¦');
});
