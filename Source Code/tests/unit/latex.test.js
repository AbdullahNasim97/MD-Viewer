import assert from 'node:assert/strict';
import { test } from 'node:test';
import { load } from '../helpers/app.mjs';

const { latexParser, BUILT_IN_TEMPLATES, fillTemplate, ...x } = await load('src/latex/latexParser.ts', 'src/latex/packages/index.ts', 'src/templates/index.ts', 'tests/helpers/renderLatex.tsx');
const parse = (body, preamble = '') => latexParser.parse(`\\documentclass{article}\n${preamble}\n\\begin{document}\n${body}\n\\end{document}`);
const types = (doc) => doc.nodes.map((node) => node.type);

test('numbers sections and keeps source lines', () => {
  const doc = parse('\\section{One}\nText.\n\\subsection{Two}\n\\section*{Plain}\n\\section{Three}');
  const headings = doc.nodes.filter((n) => /section/.test(n.type));
  assert.deepEqual(headings.map((h) => h.numberPrefix?.trim() || ''), ['1', '1.1', '', '2']);
  assert.equal(headings[0].lineNumber, 4);
});

test('numbers chapters, their sections and appendices', () => {
  const doc = parse('\\tableofcontents\n\\part{P}\n\\chapter{One}\n\\section{A}\n\\chapter{Two}\n\\section{B}\n\\subsection{C}\n\\appendix\n\\chapter{Data}\n\\section{D}');
  assert.deepEqual(doc.tocItems.map((t) => [t.numberPrefix, t.level]), [
    ['Part I', 1], ['1', 1], ['1.1', 2], ['2', 1], ['2.1', 2], ['2.1.1', 3], ['A', 1], ['A.1', 2],
  ]);
  assert.match(x.renderLatex(doc), /Appendix A/);
});

test('an article appendix letters its sections', () => {
  const doc = parse('\\section{A}\n\\appendix\n\\section{B}\n\\subsection{C}');
  assert.deepEqual(doc.tocItems.map((t) => t.numberPrefix), ['1', 'Appendix A:', 'A.1']);
});

test('line numbers survive macros and comments', () => {
  const doc = parse('% note\n\\section{\\vect{x}}', '\\newcommand{\\vect}[1]{\n  \\mathbf{#1}\n}');
  const heading = doc.nodes.find((n) => n.type === 'section');
  assert.match(heading.title, /\\mathbf\{x\}/);
  assert.equal(heading.lineNumber, 7);
});

test('a macro that uses itself does not hang', () => {
  assert.ok(parse('\\loop', '\\newcommand{\\loop}{\\loop\\loop}'));
});

test('labels resolve to numbers', () => {
  const doc = parse('\\begin{equation}\\label{eq:a}\nx\n\\end{equation}\n\\begin{figure}\n\\includegraphics{a.png}\n\\caption{C}\n\\label{fig:a}\n\\end{figure}');
  assert.equal(String(doc.symbolTable.get('eq:a').number), '1');
  assert.equal(String(doc.symbolTable.get('fig:a').number), '1');
});

test('code listings are not read as LaTeX', () => {
  const doc = parse('\\begin{lstlisting}\n\\section{Not a section} % kept\n\\end{lstlisting}');
  assert.deepEqual(types(doc), ['code']);
  assert.match(doc.nodes[0].content, /% kept/);
});

test('reports missing references with the line', () => {
  const problems = parse('See \\ref{nowhere}.').diagnostics;
  assert.ok(problems.some((p) => /nowhere/.test(p.message) && p.line === 4));
  assert.deepEqual(parse('Fine.').diagnostics, []);
});

test('contents links and heading IDs match', () => {
  const html = x.renderLatex(parse('\\tableofcontents\n\\section{One}\\label{sec:one}\n\\subsection{Two}'));
  const targets = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  assert.equal(targets.length, 2);
  for (const id of [...targets, 'sec:one']) assert.ok(html.includes(`id="${id}"`), id);
});

test('list of figures links to figures without labels', () => {
  const html = x.renderLatex(parse('\\listoffigures\n\\begin{figure}\n\\includegraphics{a.png}\n\\caption{C}\n\\end{figure}'));
  assert.ok(html.includes('href="#fig-1"') && html.includes('id="fig-1"'));
});

test('document text cannot inject markup', () => {
  const html = x.renderLatex(parse('<img src=x onerror=alert(1)> \\href{javascript:alert(1)}{click}'));
  assert.doesNotMatch(html, /<img|href="javascript/i);
});

test('every LaTeX template parses and renders without errors', () => {
  const templates = BUILT_IN_TEMPLATES.filter((t) => t.content.includes('\\documentclass'));
  assert.ok(templates.length > 5);
  for (const template of templates) {
    const doc = latexParser.parse(fillTemplate(template.content));
    assert.deepEqual(doc.diagnostics.map((d) => d.message), [], template.title);
    assert.doesNotMatch(x.renderLatex(doc), /katex-error|undefined/, template.title);
  }
});

test('packages are added once and removed cleanly', () => {
  const source = '\\documentclass{article}\n\\usepackage{amsmath, hyperref}\n\\begin{document}\n\\end{document}';
  const graphicx = x.LATEX_PACKAGES.find((p) => p.name === 'graphicx');
  const added = x.addPackage(source, graphicx);
  assert.match(added, /hyperref\}\n\\usepackage(\[[^\]]*\])?\{graphicx\}\n\\begin\{document\}/);
  assert.equal(x.addPackage(added, graphicx), added);
  assert.equal(x.removePackage(added, 'graphicx'), source);
  assert.match(x.removePackage(source, 'amsmath'), /\\usepackage\{hyperref\}/);
});
