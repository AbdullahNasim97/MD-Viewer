import { replaceCommand } from '../inline/braces';
import type { SymbolTableEntry } from '../types';
import { addSymbol, ParserState } from './state';

/** Records \index entries and footnotes, leaving only the footnote marks the inline renderer draws */
export function collectMetadata(line: string, state: ParserState): string {
  const withoutIndex = replaceCommand(line, 'index', (term) => {
    const entry = term.trim();
    if (entry && !state.indexEntries.includes(entry)) state.indexEntries.push(entry);
    return '';
  });
  return replaceCommand(withoutIndex, 'footnote', (text) => {
    const number = ++state.counters.footnote;
    state.footnotes.push({ number, text: text.trim(), page: state.page, lineNumber: state.lineNumber });
    return `\\footnotemark[${number}]`;
  });
}

/** A \label on its own line names the block above it; returns false for any other line */
export function attachLabel(line: string, state: ParserState): boolean {
  const label = line.match(/^\\label\{([^}]+)\}$/)?.[1].trim();
  if (!label) return false;
  const target = state.nodes[state.nodes.length - 1];
  if (!target) return true;
  target.label ??= label;
  if (state.symbolTable.has(label)) return true;

  const types: Partial<Record<typeof target.type, SymbolTableEntry['type']>> = { figure: 'figure', table: 'table', math: 'equation' };
  const number =
    target.numberPrefix?.trim() || target.figNumber || target.tableNumber || target.eqNumber || target.theoremNumber || 1;
  addSymbol(state, label, types[target.type] ?? 'section', number, target.title || target.caption);
  return true;
}
