import { DocumentTab } from '../../types';
import { createTabId, isSamePath } from './tabSession';

export interface OpenableFile {
  name: string;
  content: string;
  path?: string;
}

export interface TabsState {
  tabs: DocumentTab[];
  activeTabId: string;
}

/**
 * Opens a file in a new tab, or focuses the tab that already has it. A tab with
 * unsaved edits always keeps its own content.
 */
export function openInTabs({ tabs }: TabsState, file: OpenableFile): TabsState {
  const existing = tabs.find((t) =>
    file.path ? isSamePath(t.path, file.path) : !t.path && t.name === file.name && t.content === file.content
  );
  if (!existing) {
    const tab: DocumentTab = { id: createTabId(), name: file.name, path: file.path, content: file.content, isDirty: false };
    return { tabs: [...tabs, tab], activeTabId: tab.id };
  }
  const refreshed = existing.isDirty
    ? tabs
    : tabs.map((t) => (t.id === existing.id ? { ...t, content: file.content, name: file.name } : t));
  return { tabs: refreshed, activeTabId: existing.id };
}

/** Removes tabs; if the active one goes, its right-hand neighbour (else the left) takes over */
export function removeTabs({ tabs, activeTabId }: TabsState, ids: string[]): TabsState {
  const remaining = tabs.filter((t) => !ids.includes(t.id));
  if (remaining.some((t) => t.id === activeTabId)) return { tabs: remaining, activeTabId };
  const index = tabs.findIndex((t) => t.id === activeTabId);
  const next =
    tabs.slice(index + 1).find((t) => !ids.includes(t.id)) ??
    tabs.slice(0, Math.max(index, 0)).reverse().find((t) => !ids.includes(t.id));
  return { tabs: remaining, activeTabId: next?.id ?? '' };
}

/** Marks a tab saved, unless it was edited again while the write was in progress */
export function markSaved(
  tabs: DocumentTab[],
  id: string,
  saved: { content: string; path?: string; name?: string }
): DocumentTab[] {
  return tabs.map((t) =>
    t.id === id
      ? { ...t, path: saved.path ?? t.path, name: saved.name ?? t.name, isDirty: t.content !== saved.content }
      : t
  );
}

export function nextUntitledName(tabs: DocumentTab[]): string {
  let n = 1;
  while (tabs.some((t) => t.name === `Untitled ${n}.md`)) n++;
  return `Untitled ${n}.md`;
}
