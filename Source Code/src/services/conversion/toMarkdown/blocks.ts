import type { LatexASTNode } from '../../../latex/types';
import { MarkdownContext, toMarkdownInline } from './inline';

const HEADING_LEVEL: Partial<Record<LatexASTNode['type'], number>> = { part: 1, chapter: 1, section: 1, subsection: 2, subsubsection: 3 };
const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);
const quoteLines = (text: string) => text.split('\n').map((line) => `> ${line}`.trimEnd()).join('\n');
const fence = (code: string, language = '') => `\`\`\`${language}\n${code}\n\`\`\``;

function convertTable(node: LatexASTNode, ctx: MarkdownContext): string {
  ctx.stats.tables++;
  const rows = (node.tableRows ?? []).map((row) =>
    row.flatMap((cell) => {
      // A merged cell keeps its text in the first of the columns it covered
      const merged = cell.match(/^\\multicolumn\{(\d+)\}\{[^}]*\}\{([\s\S]*)\}$/);
      const text = toMarkdownInline(merged?.[2] ?? cell, ctx).replace(/\s*\n\s*/g, ' ').trim();
      return [text, ...Array(Number(merged?.[1] ?? 1) - 1).fill('')] as string[];
    })
  );
  if (rows.length === 0) return '';
  const width = Math.max(...rows.map((row) => row.length));
  const columns = (node.colSpec ?? '').replace(/[@!><]\{[^}]*\}|\{[^}]*\}|[^a-zA-Z]/g, '');
  const separators = Array.from({ length: width }, (_, i) => ({ c: ':---:', r: '---:' })[columns[i]] ?? '---');
  const line = (cells: string[]) => `| ${Array.from({ length: width }, (_, i) => cells[i] ?? '').join(' | ')} |`;
  const table = [line(rows[0]), line(separators), ...rows.slice(1).map(line)].join('\n');
  return node.caption ? `**Table ${node.tableNumber}:** ${toMarkdownInline(node.caption, ctx)}\n\n${table}` : table;
}

function convertList(node: LatexASTNode, ctx: MarkdownContext): string {
  ctx.stats.lists++;
  let number = 0;
  const items = (node.listItemsParsed ?? []).map((item) => {
    const label = item.customLabel ?? '';
    const checkbox = /square|boxtimes|boxdot|checkmark/.test(label) ? (label.includes('square') ? '[ ] ' : '[x] ') : '';
    const marker = node.isOrdered ? `${++number}.` : '-';
    const title = label && !checkbox ? `**${toMarkdownInline(label, ctx)}** ` : '';
    const body = [checkbox + title + toMarkdownInline(item.text, ctx).trim(), ...(item.children ?? []).map((child) => convertList(child, ctx))].join('\n');
    return `${marker} ${body.replace(/\n(?=.)/g, `\n${' '.repeat(marker.length + 1)}`)}`;
  });
  return items.join('\n');
}

function convertFigure(node: LatexASTNode, ctx: MarkdownContext): string {
  const images = node.subfigures?.map((sub) => ({ caption: sub.caption, file: sub.content })) ?? [{ caption: node.caption, file: node.content }];
  ctx.stats.figures += images.length;
  const lines = images.map(({ caption, file }) => `![${toMarkdownInline(caption ?? '', ctx).replace(/[[\]]/g, '')}](${file})`);
  if (node.subfigures && node.caption) lines.push(`*${toMarkdownInline(node.caption, ctx)}*`);
  return lines.join('\n\n');
}

function convertMath(node: LatexASTNode, ctx: MarkdownContext): string {
  ctx.stats.mathBlocks++;
  // Keep the number of an equation the text can refer to
  const tag = node.label && node.eqNumber ? ` \\tag{${node.eqNumber}}` : '';
  return `$$\n${node.content}${tag}\n$$`;
}

export function convertBlock(node: LatexASTNode, ctx: MarkdownContext): string {
  const inline = (text = '') => toMarkdownInline(text, ctx).trim();
  const level = HEADING_LEVEL[node.type];
  if (level) {
    ctx.stats.headings++;
    return `${'#'.repeat(level)} ${inline(node.title)}`;
  }
  switch (node.type) {
    case 'toc': return '[TOC]';
    case 'pagebreak': return '---';
    case 'abstract': return `**Abstract.** ${inline(node.content)}`;
    case 'paragraph':
    case 'subparagraph': return `**${inline(node.title)}** ${inline(node.content)}`.trim();
    case 'math': return convertMath(node, ctx);
    case 'figure':
    case 'wrapfigure': return convertFigure(node, ctx);
    case 'table': return convertTable(node, ctx);
    case 'list': return convertList(node, ctx);
    case 'quote': return quoteLines(inline(node.content));
    case 'verse': return quoteLines((node.verseLines ?? []).map(inline).join('<br>\n'));
    case 'theorem': {
      const title = node.theoremTitle ? ` (${inline(node.theoremTitle)})` : '';
      return quoteLines(`**${capitalize(node.theoremType!)} ${node.theoremNumber}${title}.** ${inline(node.content)}`);
    }
    case 'proof': return `*${inline(node.proofTitle)}.* ${inline(node.content)} ∎`;
    case 'code':
      ctx.stats.codeBlocks++;
      return fence(node.content ?? '', node.codeLanguage?.toLowerCase());
    case 'diagram': return fence(`\\begin{tikzpicture}\n${node.content}\n\\end{tikzpicture}`, 'latex-tikz');
    case 'algorithm': {
      const steps = (node.algLines ?? []).map((line) => '  '.repeat(line.indent) + line.text).join('\n');
      return `**Algorithm ${node.algNumber}:** ${inline(node.algTitle)}\n\n${fence(steps)}`;
    }
    case 'frame': return `## ${inline(node.frameTitle)}\n\n${inline(node.content)}`;
    default: return inline(node.content);
  }
}
