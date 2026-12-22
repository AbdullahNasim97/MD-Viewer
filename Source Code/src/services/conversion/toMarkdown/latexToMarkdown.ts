import { latexParser } from '../../../latex/latexParser';
import { emptyStats } from '../types';
import { convertBlock } from './blocks';
import { MarkdownContext, toMarkdownInline } from './inline';

/** Converts a LaTeX document from the same parsed blocks the preview shows */
export function latexToMarkdown(latex: string) {
  // The parser only reads what is inside the document environment
  const source = latex.includes('\\begin{document}') ? latex : `\\begin{document}\n${latex}\n\\end{document}`;
  const doc = latexParser.parse(source);
  const ctx: MarkdownContext = { doc, stats: emptyStats() };
  const inline = (text: string) => toMarkdownInline(text, ctx).trim();

  const sections = doc.nodes.map((node) => convertBlock(node, ctx)).filter(Boolean);
  if (doc.references.length > 0) {
    sections.push('# References', doc.references.map((ref) => `- **[${ref.key}]** ${inline(ref.text)}`).join('\n'));
  }
  if (doc.footnotes.length > 0) {
    ctx.stats.footnotes = doc.footnotes.length;
    sections.push(doc.footnotes.map((note) => `[^${note.number}]: ${inline(note.text)}`).join('\n'));
  }

  const plain = (text: string) => JSON.stringify(inline(text).replace(/\\([*_`<|])/g, '$1').replace(/\s*(?:<br>|\n)\s*/g, ' '));
  const hasDate = /\\date\{(?!\s*\\today|\s*\})/.test(latex);
  const fields = [
    doc.title && `title: ${plain(doc.title)}`,
    doc.authors.length > 0 && `author: ${plain(doc.authors.join(', '))}`,
    hasDate && doc.date && `date: ${plain(doc.date)}`,
  ].filter(Boolean);
  const frontMatter = fields.length > 0 ? `---\n${fields.join('\n')}\n---\n\n` : '';
  return { text: `${frontMatter}${sections.join('\n\n')}\n`, stats: ctx.stats };
}
