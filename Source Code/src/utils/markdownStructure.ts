import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { toString } from 'mdast-util-to-string';
import { visit, SKIP } from 'unist-util-visit';
import type { Root, Heading, List, ListItem, Paragraph, PhrasingContent, Text } from 'mdast';

/**
 * Single source of truth for Markdown heading IDs. The preview, the outline
 * panel and [TOC] all derive IDs from this module, so links between them can
 * never disagree.
 */

// GitHub-style slug: keeps letters/numbers in any script, one hyphen per space
export function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

/** Plain text of a LaTeX section title, e.g. `\textbf{Intro}` -> `Intro`. */
export function latexTitleText(rawTitle: string): string {
  const raw = rawTitle.trim();
  return raw.replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, '').trim() || raw;
}

/** Heading ID for a LaTeX section, shared by the LaTeX renderer and the outline. */
export function latexHeadingId(rawTitle: string, fallback: string): string {
  return slugify(latexTitleText(rawTitle)) || fallback;
}

export function createSlugger() {
  const seen = new Map<string, number>();
  return (text: string): string => {
    const base = slugify(text) || 'section';
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };
}

export interface MarkdownHeading {
  id: string;
  level: number;
  text: string;
  line?: number;
}

const CALLOUT_RE = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*\r?\n?/i;
const TOC_RE = /^\[\[?TOC\]\]?$/i;
const CITATION_RE = /\[@([\w:-]+)\]/g;

function assignHeadingIds(tree: Root): MarkdownHeading[] {
  const slug = createSlugger();
  const headings: MarkdownHeading[] = [];
  visit(tree, 'heading', (node: Heading) => {
    const text = toString(node);
    const id = slug(text);
    node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } };
    headings.push({ id, level: node.depth, text, line: node.position?.start.line });
  });
  return headings;
}

function buildTocList(headings: MarkdownHeading[]): List {
  const root: List = { type: 'list', ordered: false, spread: false, children: [] };
  const stack: { level: number; list: List }[] = [{ level: 0, list: root }];
  for (const h of headings) {
    while (stack.length > 1 && stack[stack.length - 1].level >= h.level) stack.pop();
    const item: ListItem = {
      type: 'listItem',
      spread: false,
      children: [{
        type: 'paragraph',
        children: [{ type: 'link', url: `#${h.id}`, children: [{ type: 'text', value: h.text }] }],
      }],
    };
    stack[stack.length - 1].list.children.push(item);
    const sublist: List = { type: 'list', ordered: false, spread: false, children: [] };
    item.children.push(sublist);
    stack.push({ level: h.level, list: sublist });
  }
  // Drop the empty sublists created for leaf headings
  visit(root, 'listItem', (item: ListItem) => {
    item.children = item.children.filter((c) => c.type !== 'list' || c.children.length > 0);
  });
  return root;
}

function splitCitations(node: Text): PhrasingContent[] | null {
  const parts: PhrasingContent[] = [];
  let last = 0;
  for (const match of node.value.matchAll(CITATION_RE)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ type: 'text', value: node.value.slice(last, index) });
    parts.push({
      type: 'text',
      value: `[@${match[1]}]`,
      data: { hName: 'cite', hProperties: { className: ['citation-pill'] } },
    });
    last = index + match[0].length;
  }
  if (parts.length === 0) return null;
  if (last < node.value.length) parts.push({ type: 'text', value: node.value.slice(last) });
  return parts;
}

/**
 * Remark plugin: heading IDs, [TOC] expansion, [@citation] pills and GitHub
 * callouts. Working on the syntax tree means code blocks are never touched.
 */
export function remarkLuminaStructure() {
  return (tree: Root) => {
    const headings = assignHeadingIds(tree);

    visit(tree, 'paragraph', (node: Paragraph, index, parent) => {
      if (!parent || index === undefined || !TOC_RE.test(toString(node).trim())) return;
      parent.children.splice(index, 1, buildTocList(headings));
      return [SKIP, index + 1];
    });

    visit(tree, 'text', (node: Text, index, parent) => {
      if (!parent || index === undefined) return;
      const parts = splitCitations(node);
      if (!parts) return;
      parent.children.splice(index, 1, ...(parts as typeof parent.children));
      return [SKIP, index + parts.length];
    });

    visit(tree, 'blockquote', (node) => {
      const first = node.children[0];
      if (first?.type !== 'paragraph') return;
      const lead = first.children[0];
      if (lead?.type !== 'text') return;
      const match = lead.value.match(CALLOUT_RE);
      if (!match) return;
      lead.value = lead.value.slice(match[0].length);
      if (!lead.value) first.children.shift();
      // A soft line break right after the marker would leave a stray blank line
      if (first.children[0]?.type === 'break') first.children.shift();
      if (first.children.length === 0) node.children.shift();
      node.data = { ...node.data, hProperties: { dataCallout: match[1].toUpperCase() } };
    });
  };
}

const outlineParser = unified().use(remarkParse).use(remarkGfm).use(remarkMath);

/** Headings exactly as the preview renders them (same parser, same slugger). */
export function extractMarkdownHeadings(content: string): MarkdownHeading[] {
  return assignHeadingIds(outlineParser.parse(content) as Root);
}
