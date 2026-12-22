import type { Root } from 'mdast';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { emptyStats } from '../types';
import { convertBlocks } from './blocks';
import { LatexContext } from './inline';
import { escapeLatex } from './latexText';

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath);

const PACKAGES = [
  '[utf8]{inputenc}', '{amsmath,amssymb}', '{graphicx}', '[normalem]{ulem}', '{booktabs}', '{listings}', '{xcolor}', '{hyperref}',
];

/** Title, author and date from the YAML block at the top of the document */
function readFrontMatter(markdown: string) {
  const block = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  const field = (name: string) =>
    block?.[1].match(new RegExp(`^${name}:[ \\t]*(.*)$`, 'mi'))?.[1].trim().replace(/^(["'])(.*)\1$/, '$2') ?? '';
  return { title: field('title'), author: field('author'), date: field('date'), body: markdown.slice(block?.[0].length ?? 0) };
}

export function markdownToLatex(markdown: string) {
  const { title, author, date, body } = readFrontMatter(markdown);
  const tree = parser.parse(body) as Root;
  const ctx: LatexContext = { source: body, stats: emptyStats(), definitions: new Map(), footnotes: new Map(), usedFootnotes: new Map() };
  visit(tree, (node) => {
    if (node.type === 'definition') ctx.definitions.set(node.identifier, node);
    if (node.type === 'footnoteDefinition') ctx.footnotes.set(node.identifier, node);
  });

  const preamble = ['\\documentclass{article}', ...PACKAGES.map((p) => `\\usepackage${p}`), '\\lstset{basicstyle=\\ttfamily\\small,breaklines=true}'];
  if (title) {
    preamble.push('', `\\title{${escapeLatex(title)}}`, `\\author{${escapeLatex(author)}}`, `\\date{${escapeLatex(date) || '\\today'}}`);
  }
  const content = [title && '\\maketitle', convertBlocks(tree.children, ctx)].filter(Boolean).join('\n\n');
  return { text: `${preamble.join('\n')}\n\n\\begin{document}\n\n${content}\n\n\\end{document}\n`, stats: ctx.stats };
}
