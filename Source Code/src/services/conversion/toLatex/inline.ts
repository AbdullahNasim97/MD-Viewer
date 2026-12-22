import type { Definition, FootnoteDefinition, Image, ImageReference, LinkReference, PhrasingContent } from 'mdast';
import { HIGHLIGHT_COLORS } from '../../../utils/highlightColors';
import { ConversionStats } from '../types';
import { convertText, escapeLatex, escapeUrl } from './latexText';

export interface LatexContext {
  source: string;
  stats: ConversionStats;
  definitions: Map<string, Definition>;
  footnotes: Map<string, FootnoteDefinition>;
  /** Footnotes already written, by the number they were given */
  usedFootnotes: Map<string, number>;
}

const OPEN_TAGS: Record<string, string> = {
  u: '\\underline{', b: '\\textbf{', strong: '\\textbf{', i: '\\textit{', em: '\\textit{', s: '\\sout{', del: '\\sout{',
  sup: '\\textsuperscript{', sub: '\\textsubscript{', kbd: '\\texttt{', code: '\\texttt{',
};

/** Tags with a LaTeX counterpart become commands; the others are dropped and their text stays */
function convertTag(html: string): string {
  if (/^<br\s*\/?>$/i.test(html)) return '\\\\\n';
  const tag = html.match(/^<(\/?)([a-z0-9]+)/i);
  if (!tag) return '';
  const name = tag[2].toLowerCase();
  if (name === 'mark' && !tag[1]) {
    const color = HIGHLIGHT_COLORS.find(({ hex }) => html.toLowerCase().includes(hex));
    return `\\colorbox{${color?.latex ?? 'yellow'}}{`;
  }
  if (name !== 'mark' && !(name in OPEN_TAGS)) return '';
  return tag[1] ? '}' : OPEN_TAGS[name];
}

export function resolveImage(node: Image | ImageReference, ctx: LatexContext) {
  const url = node.type === 'image' ? node.url : ctx.definitions.get(node.identifier)?.url ?? '';
  return { url, alt: node.alt ?? '', isRemote: /^(?:https?|data):/i.test(url) };
}

function convertImage(node: Image | ImageReference, ctx: LatexContext): string {
  const { url, alt, isRemote } = resolveImage(node, ctx);
  // LaTeX can only include files, so an image from the web becomes a link to it
  return isRemote ? `\\href{${escapeUrl(url)}}{${escapeLatex(alt || 'image')}}` : `\\includegraphics[height=1em]{${url}}`;
}

function convertLink(url: string, children: PhrasingContent[], ctx: LatexContext): string {
  const text = convertInline(children, ctx);
  if (!url || url.startsWith('#')) return text;
  return text === escapeLatex(url) ? `\\url{${escapeUrl(url)}}` : `\\href{${escapeUrl(url)}}{${text}}`;
}

function convertFootnote(identifier: string, ctx: LatexContext): string {
  const used = ctx.usedFootnotes.get(identifier);
  if (used) return `\\footnotemark[${used}]`;
  ctx.usedFootnotes.set(identifier, ctx.usedFootnotes.size + 1);
  ctx.stats.footnotes++;
  const paragraphs = ctx.footnotes.get(identifier)?.children.flatMap((c) => (c.type === 'paragraph' ? [convertInline(c.children, ctx)] : []));
  return `\\footnote{${paragraphs?.join(' ') || escapeLatex(identifier)}}`;
}

function convertNode(node: PhrasingContent, ctx: LatexContext): string {
  switch (node.type) {
    case 'text': return convertText(node.value, () => ctx.stats.citations++);
    case 'strong': return `\\textbf{${convertInline(node.children, ctx)}}`;
    case 'emphasis': return `\\textit{${convertInline(node.children, ctx)}}`;
    case 'delete': return `\\sout{${convertInline(node.children, ctx)}}`;
    case 'inlineCode': return `\\texttt{${escapeLatex(node.value)}}`;
    case 'inlineMath': return `$${node.value}$`;
    case 'break': return '\\\\\n';
    case 'html': return convertTag(node.value);
    case 'link': return convertLink(node.url, node.children, ctx);
    case 'linkReference': return convertLink(ctx.definitions.get((node as LinkReference).identifier)?.url ?? '', node.children, ctx);
    case 'image':
    case 'imageReference': return convertImage(node, ctx);
    case 'footnoteReference': return convertFootnote(node.identifier, ctx);
    default: return '';
  }
}

export const convertInline = (nodes: PhrasingContent[], ctx: LatexContext): string => nodes.map((node) => convertNode(node, ctx)).join('');
