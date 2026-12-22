import { toString } from 'mdast-util-to-string';
import type { Blockquote, Code, List, ListItem, Paragraph, RootContent, Table } from 'mdast';
import { convertInline, LatexContext, resolveImage } from './inline';
import { escapeLatex } from './latexText';

const HEADINGS = ['section', 'subsection', 'subsubsection', 'paragraph', 'subparagraph', 'subparagraph'];
/** Names the listings package knows; any other language would stop the document from compiling */
const LANGUAGES: Record<string, string> = {
  python: 'Python', py: 'Python', java: 'Java', c: 'C', cpp: 'C++', 'c++': 'C++', csharp: '[Sharp]C', cs: '[Sharp]C', sh: 'bash', bash: 'bash',
  sql: 'SQL', html: 'HTML', xml: 'XML', ruby: 'Ruby', php: 'PHP', r: 'R', matlab: 'Matlab', perl: 'Perl', haskell: 'Haskell', tex: 'TeX', latex: 'TeX',
};

const indent = (text: string) => text.replace(/^(?=.)/gm, '  ');
const environment = (name: string, body: string, options = '') => `\\begin{${name}}${options}\n${body}\n\\end{${name}}`;

function displayMath(value: string, ctx: LatexContext): string {
  ctx.stats.mathBlocks++;
  // These environments are display math already and cannot be nested in another
  const isStandalone = /^\\begin\{(?:align|gather|equation|multline|eqnarray|alignat)\*?\}/.test(value.trim());
  return isStandalone ? value.trim() : `\\[\n${indent(value.trim())}\n\\]`;
}

function convertParagraph(node: Paragraph, ctx: LatexContext): string {
  const [only] = node.children;
  if (node.children.length === 1 && (only.type === 'image' || only.type === 'imageReference')) {
    const { url, alt, isRemote } = resolveImage(only, ctx);
    if (!isRemote) {
      ctx.stats.figures++;
      const caption = alt && `\n  \\caption{${escapeLatex(alt)}}`;
      return environment('figure', `  \\centering\n  \\includegraphics[width=\\linewidth]{${url}}${caption}`, '[htbp]');
    }
  }
  // $$x$$ on one line is parsed as inline math
  if (node.children.length === 1 && only.type === 'inlineMath' && ctx.source.startsWith('$$', only.position?.start.offset)) {
    return displayMath(only.value, ctx);
  }
  return /^\[\[?TOC\]\]?$/i.test(toString(node).trim()) ? '\\tableofcontents' : convertInline(node.children, ctx);
}

function convertTable(node: Table, ctx: LatexContext): string {
  ctx.stats.tables++;
  const columns = node.children[0].children.map((_, i) => (node.align?.[i] ?? 'left')[0]).join('');
  const [header, ...rows] = node.children.map((row) => `  ${row.children.map((cell) => convertInline(cell.children, ctx)).join(' & ')} \\\\`);
  const body = ['  \\toprule', header, '  \\midrule', ...rows, '  \\bottomrule'].join('\n');
  return environment('table', `  \\centering\n${indent(environment('tabular', body, `{${columns}}`))}`, '[htbp]');
}

function convertItem(item: ListItem, ctx: LatexContext): string {
  const marker = item.checked == null ? '\\item' : `\\item[$\\${item.checked ? 'boxtimes' : 'square'}$]`;
  return `${marker} ${convertBlocks(item.children, ctx).trim()}`;
}

function convertList(node: List, ctx: LatexContext): string {
  ctx.stats.lists++;
  const start = node.ordered && node.start && node.start !== 1 ? `  \\setcounter{enumi}{${node.start - 1}}\n` : '';
  const items = node.children.map((item) => indent(convertItem(item, ctx))).join('\n');
  return environment(node.ordered ? 'enumerate' : 'itemize', start + items);
}

function convertQuote(node: Blockquote, ctx: LatexContext): string {
  const body = convertBlocks(node.children, ctx);
  const callout = body.match(/^\[!(\w+)\]\s*/);
  if (!callout) return environment('quote', body);
  const title = callout[1][0].toUpperCase() + callout[1].slice(1).toLowerCase();
  return environment('quote', `\\textbf{${title}:} ${body.slice(callout[0].length)}`);
}

function convertCode(node: Code, ctx: LatexContext): string {
  ctx.stats.codeBlocks++;
  if (node.lang === 'latex-tikz') return node.value;
  const language = LANGUAGES[node.lang?.toLowerCase() ?? ''];
  const options = node.lang === 'mermaid' ? '[caption={Mermaid diagram}]' : language ? `[language=${language.startsWith('[') ? `{${language}}` : language}]` : '';
  return environment('lstlisting', node.value, options);
}

function convertHtml(html: string): string {
  const comment = html.trim().match(/^<!--([\s\S]*?)-->$/);
  if (comment) return comment[1].trim().split('\n').map((line) => `% ${line.trim()}`).join('\n');
  return escapeLatex(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, '').trim());
}

function convertBlock(node: RootContent, ctx: LatexContext): string {
  switch (node.type) {
    case 'heading':
      ctx.stats.headings++;
      return `\\${HEADINGS[node.depth - 1]}{${convertInline(node.children, ctx)}}`;
    case 'paragraph': return convertParagraph(node, ctx);
    case 'math': return displayMath(node.value, ctx);
    case 'table': return convertTable(node, ctx);
    case 'list': return convertList(node, ctx);
    case 'blockquote': return convertQuote(node, ctx);
    case 'code': return convertCode(node, ctx);
    case 'thematicBreak': return '\\noindent\\hrulefill';
    case 'html': return convertHtml(node.value);
    default: return '';
  }
}

export const convertBlocks = (nodes: RootContent[], ctx: LatexContext): string =>
  nodes.map((node) => convertBlock(node, ctx)).filter(Boolean).join('\n\n');
