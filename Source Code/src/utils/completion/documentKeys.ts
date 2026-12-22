import type { CompletionItem } from './types';

const unique = (keys: string[]) => [...new Set(keys.map((key) => key.trim()))];
const command = (name: string, key: string, kind: CompletionItem['kind'], detail: string): CompletionItem => ({
  label: `\\${name}{${key}}`,
  insertText: `\\${name}{${key}}`,
  kind,
  detail,
});

/** Keys of the \bibitem and BibTeX entries in the document */
export function findCitationKeys(content: string): CompletionItem[] {
  const keys = Array.from(content.matchAll(/\\bibitem(?:\[[^\]]*\])?\{([^}]+)\}|@[a-zA-Z]+\s*\{\s*([^,\s]+)\s*,/g), (m) => m[1] ?? m[2]);
  return unique(keys).map((key) => command('cite', key, 'citation', 'Citation'));
}

/** Names of the \label commands in the document */
export function findLabels(content: string): CompletionItem[] {
  const keys = Array.from(content.matchAll(/\\label\{([^}]+)\}/g), (m) => m[1]);
  return unique(keys).map((key) => command(/^eqn?:/.test(key) ? 'eqref' : 'ref', key, 'reference', 'Cross-reference'));
}
