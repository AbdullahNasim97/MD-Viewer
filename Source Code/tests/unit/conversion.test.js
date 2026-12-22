import assert from 'node:assert/strict';
import { test } from 'node:test';
import { load } from '../helpers/app.mjs';

const { convertDocument, BUILT_IN_TEMPLATES, latexParser } = await load('src/services/conversion/index.ts', 'src/templates/index.ts', 'src/latex/latexParser.ts');
const toLatex = (source) => convertDocument(source, 'a.md').targetContent;
const toMarkdown = (body) => convertDocument(`\\documentclass{article}\n\\begin{document}\n${body}\n\\end{document}`, 'a.tex').targetContent;

test('Markdown becomes a LaTeX document', () => {
  const latex = toLatex('# Title\n\nSome **bold** and *slanted* text, 50% & more.\n\n- one\n- two\n\n$$x^2$$');
  assert.match(latex, /\\documentclass/);
  assert.match(latex, /\\textbf\{bold\}/);
  assert.match(latex, /50\\% \\& more/);
  assert.match(latex, /\\begin\{itemize\}[\s\S]*\\item one[\s\S]*\\end\{itemize\}/);
  assert.match(latex, /\\\[\s*x\^2\s*\\\]/);
});

test('code is not changed by either conversion', () => {
  const code = 'a = "50%" & b_1  # **not bold**';
  assert.ok(toLatex(`# T\n\n\`\`\`python\n${code}\n\`\`\``).includes(code));
  assert.ok(toMarkdown(`\\begin{lstlisting}[language=Python]\n${code}\n\\end{lstlisting}`).includes(code));
});

test('LaTeX becomes Markdown', () => {
  const markdown = toMarkdown('\\section{One}\nA \\textbf{bold \\emph{nested}} word~\\cite{knuth}.\n\\begin{enumerate}\n\\item first\n\\item second\n\\end{enumerate}');
  assert.match(markdown, /^#+ One/m);
  assert.match(markdown, /\*\*bold \*nested\*\*\*/);
  assert.match(markdown, /\[@knuth\]/);
  assert.match(markdown, /1\. first\n+2\. second/);
});

test('converted Markdown templates are valid for the LaTeX preview', () => {
  for (const template of BUILT_IN_TEMPLATES.filter((t) => !t.content.includes('\\documentclass'))) {
    const problems = latexParser.parse(toLatex(template.content)).diagnostics.filter((d) => d.type === 'error');
    assert.deepEqual(problems.map((p) => p.message), [], template.title);
  }
});
