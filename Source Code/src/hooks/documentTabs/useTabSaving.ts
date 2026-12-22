import { MutableRefObject, useCallback, useEffect, useRef, useState } from 'react';
import { DocumentTab } from '../../types';
import { downloadTextFile } from '../../utils/downloadFile';
import { markSaved, TabsState } from './tabOperations';

interface UseTabSavingOptions {
  tabs: DocumentTab[];
  stateRef: MutableRefObject<TabsState>;
  setTabs: (update: (prev: DocumentTab[]) => DocumentTab[]) => void;
  onAddToRecent?: (doc: { name: string; path: string }) => void;
  onError?: (message: string) => void;
  autoSaveEnabled: boolean;
}

export function useTabSaving({ tabs, stateRef, setTabs, onAddToRecent, onError, autoSaveEnabled }: UseTabSavingOptions) {
  const [lastAutoSaveTime, setLastAutoSaveTime] = useState<number | null>(null);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  // Writes run one after another so an older save can never land on top of a newer one
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());

  const writeTab = useCallback(
    async (tabId: string, saveAs: boolean): Promise<boolean> => {
      const tab = stateRef.current.tabs.find((t) => t.id === tabId);
      if (!tab) return false;
      const { content, name, path } = tab;

      if (!window.electronAPI) {
        downloadTextFile(name, content);
        setTabs((prev) => markSaved(prev, tabId, { content }));
        return true;
      }
      const result =
        saveAs || !path
          ? await window.electronAPI.saveFileAs({ defaultName: name, content })
          : await window.electronAPI.saveFile({ filePath: path, content });
      if (!result.success) {
        if (!result.canceled) onError?.(`Could not save "${name}": ${result.error ?? 'unknown error'}`);
        return false;
      }
      setTabs((prev) => markSaved(prev, tabId, { content, path: result.path, name: result.name }));
      return true;
    },
    [stateRef, setTabs, onError]
  );

  const saveTab = useCallback(
    (tabId: string, saveAs = false): Promise<boolean> => {
      const job = queueRef.current.then(() => writeTab(tabId, saveAs)).catch((err) => {
        onError?.(`Could not save: ${err?.message ?? err}`);
        return false;
      });
      queueRef.current = job;
      return job;
    },
    [writeTab, onError]
  );

  const saveCurrentDocument = useCallback(
    async (saveAs = false): Promise<boolean> => {
      const { activeTabId } = stateRef.current;
      const saved = await saveTab(activeTabId, saveAs);
      const tab = stateRef.current.tabs.find((t) => t.id === activeTabId);
      if (saved && tab?.path) onAddToRecent?.({ name: tab.name, path: tab.path });
      return saved;
    },
    [saveTab, stateRef, onAddToRecent]
  );

  // Autosave every edited tab that has a file, 1.5 s after the last change
  useEffect(() => {
    const pending = tabs.filter((t) => t.isDirty && t.path);
    if (!autoSaveEnabled || !window.electronAPI || pending.length === 0) return;
    const timer = setTimeout(async () => {
      setIsAutoSaving(true);
      const results = await Promise.all(pending.map((t) => saveTab(t.id)));
      if (results.some(Boolean)) setLastAutoSaveTime(Date.now());
      setIsAutoSaving(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [tabs, autoSaveEnabled, saveTab]);

  return { saveTab, saveCurrentDocument, lastAutoSaveTime, isAutoSaving };
}
