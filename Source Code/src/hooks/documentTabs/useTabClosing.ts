import { MutableRefObject, useCallback } from 'react';
import { DocumentTab } from '../../types';
import { removeTabs, TabsState } from './tabOperations';

interface UseTabClosingOptions {
  stateRef: MutableRefObject<TabsState>;
  update: (change: (prev: TabsState) => TabsState) => void;
  saveTab: (tabId: string) => Promise<boolean>;
  onClearHistories?: (closedTabIds: string[]) => void;
  onZeroTabs?: () => void;
  autoSaveEnabled: boolean;
}

const askAboutUnsaved = async (name: string) => {
  if (window.electronAPI) return window.electronAPI.confirmUnsaved(name);
  return window.confirm(`Close "${name}" without saving your changes?`) ? 'discard' : 'cancel';
};

export function useTabClosing({ stateRef, update, saveTab, onClearHistories, onZeroTabs, autoSaveEnabled }: UseTabClosingOptions) {
  /** True when the tab may be closed: it is clean, was saved, or the user chose to discard it */
  const settleUnsaved = useCallback(
    async (tab: DocumentTab): Promise<boolean> => {
      if (!tab.isDirty) return true;
      if (tab.path && autoSaveEnabled && window.electronAPI && (await saveTab(tab.id))) return true;
      const choice = await askAboutUnsaved(tab.name);
      return choice === 'save' ? saveTab(tab.id) : choice === 'discard';
    },
    [autoSaveEnabled, saveTab]
  );

  const closeTabs = useCallback(
    async (select: (tabs: DocumentTab[]) => DocumentTab[]) => {
      const closing = select(stateRef.current.tabs);
      for (const tab of closing) {
        if (!(await settleUnsaved(tab))) return;
      }
      const ids = closing.map((t) => t.id);
      if (ids.length === 0) return;
      update((prev) => removeTabs(prev, ids));
      onClearHistories?.(ids);
      if (stateRef.current.tabs.length === 0) onZeroTabs?.();
    },
    [stateRef, settleUnsaved, update, onClearHistories, onZeroTabs]
  );

  const closeTab = useCallback((id: string) => closeTabs((tabs) => tabs.filter((t) => t.id === id)), [closeTabs]);

  const closeOtherTabs = useCallback(
    (keepId: string) => closeTabs((tabs) => tabs.filter((t) => t.id !== keepId)),
    [closeTabs]
  );

  const closeAllTabs = useCallback(() => closeTabs((tabs) => tabs), [closeTabs]);

  const closeTabsToRight = useCallback(
    (targetId: string) =>
      closeTabs((tabs) => {
        const index = tabs.findIndex((t) => t.id === targetId);
        return index === -1 ? [] : tabs.slice(index + 1);
      }),
    [closeTabs]
  );

  return { closeTab, closeOtherTabs, closeAllTabs, closeTabsToRight };
}
