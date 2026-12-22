import { useCallback, useEffect, useMemo } from 'react';
import { DocumentTab } from '../types';
import { useTabsState } from './documentTabs/useTabsState';
import { useTabSaving } from './documentTabs/useTabSaving';
import { useTabClosing } from './documentTabs/useTabClosing';
import { useTabOpening } from './documentTabs/useTabOpening';

interface UseDocumentTabsOptions {
  onRecordEdit?: (tabId: string, prevContent: string) => void;
  onClearHistories?: (closedTabIds: string[]) => void;
  onAddToRecent?: (doc: { name: string; path: string; size?: number }) => void;
  onOpened?: () => void;
  onZeroTabs?: () => void;
  onError?: (message: string) => void;
  autoSaveEnabled?: boolean;
}

const NO_DOCUMENT: DocumentTab = { id: '', name: 'No Document', content: '', isDirty: false };

export function useDocumentTabs({
  onRecordEdit,
  onClearHistories,
  onAddToRecent,
  onOpened,
  onZeroTabs,
  onError,
  autoSaveEnabled = true,
}: UseDocumentTabsOptions) {
  const { tabs, activeTabId, stateRef, update, setTabs, setActiveTabId } = useTabsState();

  const { saveTab, saveCurrentDocument, lastAutoSaveTime, isAutoSaving } = useTabSaving({
    tabs, stateRef, setTabs, onAddToRecent, onError, autoSaveEnabled,
  });
  const { closeTab, closeOtherTabs, closeAllTabs, closeTabsToRight } = useTabClosing({
    stateRef, update, saveTab, onClearHistories, onZeroTabs, autoSaveEnabled,
  });
  const { openDocument, openFilePath, openFiles, openFileDialog, createNewDocument } = useTabOpening({
    stateRef, update, onAddToRecent, onOpened, onError,
  });

  const activeDocument = useMemo<DocumentTab>(
    () => tabs.find((t) => t.id === activeTabId) ?? NO_DOCUMENT,
    [tabs, activeTabId]
  );

  useEffect(() => {
    window.electronAPI?.setTitle(activeDocument.name);
  }, [activeDocument.name]);

  // Renaming detaches the tab from its file so a converted document
  // (e.g. .md -> .tex) is never autosaved over the original
  const renameTab = useCallback(
    (tabId: string, name: string) =>
      setTabs((prev) => prev.map((t) => (t.id === tabId ? { ...t, name, path: undefined, isDirty: true } : t))),
    [setTabs]
  );

  const updateActiveContent = useCallback(
    (newContent: string, pushToHistory = true) => {
      const { tabs: current, activeTabId: id } = stateRef.current;
      const previous = current.find((t) => t.id === id)?.content;
      if (previous === undefined || previous === newContent) return;
      if (pushToHistory) onRecordEdit?.(id, previous);
      setTabs((prev) => prev.map((t) => (t.id === id ? { ...t, content: newContent, isDirty: true } : t)));
    },
    [stateRef, setTabs, onRecordEdit]
  );

  return {
    tabs,
    setTabs,
    activeTabId,
    setActiveTabId,
    activeDocument,
    openDocument,
    openFilePath,
    openFiles,
    openFileDialog,
    closeTab,
    closeOtherTabs,
    closeAllTabs,
    closeTabsToRight,
    renameTab,
    createNewDocument,
    updateActiveContent,
    saveCurrentDocument,
    lastAutoSaveTime,
    isAutoSaving,
  };
}
