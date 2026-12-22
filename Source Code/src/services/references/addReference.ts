import { TABLE_HEADER_RE } from './styles';
import { isMarkdownStyle, ReferenceStyle } from './types';

const insertAt = (text: string, index: number, added: string) => text.slice(0, index) + added + text.slice(index);

function addToBibliography(content: string, entry: string): string {
  const listEnd = content.lastIndexOf('\\end{thebibliography}');
  if (listEnd !== -1) return insertAt(content, listEnd, `${entry}\n`);
  const list = `\\begin{thebibliography}{99}\n${entry}\n\\end{thebibliography}\n`;
  const documentEnd = content.lastIndexOf('\\end{document}');
  return documentEnd === -1 ? `${content.trimEnd()}\n\n${list}` : insertAt(content, documentEnd, `${list}\n`);
}

function addToTable(content: string, entry: string): string | null {
  const header = content.match(TABLE_HEADER_RE);
  if (header?.index === undefined) return null;
  const rows = content.slice(header.index).match(/^(?:[ \t]*\|.*(?:\n|$))+/)?.[0].trimEnd() ?? header[0];
  return insertAt(content, header.index + rows.length, `\n${entry}`);
}

/** Adds an entry to the document's reference list, which is created when there is none */
function addEntry(content: string, entry: string, style: ReferenceStyle): string {
  if (!isMarkdownStyle(style)) return addToBibliography(content, entry);
  const extended = style === 'table' && addToTable(content, entry);
  if (extended) return extended;

  const block = style === 'table' ? `| Ref | Authors | Title | Year | Published in |\n| --- | --- | --- | --- | --- |\n${entry}` : entry;
  const heading = /^#{1,3}[ \t]+(?:References|Bibliography)[ \t]*$/im.exec(content);
  if (!heading) return `${content.trimEnd()}\n\n## References\n\n${block}\n`;
  const start = heading.index + heading[0].length;
  const next = content.slice(start).search(/^#{1,6}[ \t]/m);
  const end = next === -1 ? content.length : start + next;
  return `${content.slice(0, end).trimEnd()}\n\n${block}\n${next === -1 ? '' : `\n${content.slice(end)}`}`;
}

/** Cites a new reference at the caret and lists it; without a caret it is only listed */
export function addReference(content: string, caret: number | null, citation: string, entry: string, style: ReferenceStyle) {
  if (caret === null) return { content: addEntry(content, entry, style), caret: null };
  return { content: addEntry(insertAt(content, caret, citation), entry, style), caret: caret + citation.length };
}
