import { visit } from 'unist-util-visit';
import type { List, ListItem, PhrasingContent, Text } from 'mdast';

export interface MarkdownHeading {
  id: string;
  level: number;
  text: string;
  line?: number;
}

const CITATION_RE = /\[@([\w:-]+)\]/g;

/** Nested list of links for [TOC] */
export function buildTocList(headings: MarkdownHeading[]): List {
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

/** Splits text around [@citations]; null when there are none */
export function splitCitations(node: Text): PhrasingContent[] | null {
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
