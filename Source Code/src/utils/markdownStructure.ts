import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { toString } from 'mdast-util-to-string';
import { visit, SKIP } from 'unist-util-visit';
import type { Root, Heading, Paragraph, Text } from 'mdast';
import { buildTocList, MarkdownHeading, splitCitations } from './markdownNodes';
import { createSlugger } from './slug';

/**
 * Single source of truth for Markdown heading IDs. The preview, the outline
 * panel and [TOC] all derive IDs from this module, so links between them can
 * never disagree.
 */

const CALLOUT_RE = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*\r?\n?/i;
const TOC_RE = /^\[\[?TOC\]\]?$/i;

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
