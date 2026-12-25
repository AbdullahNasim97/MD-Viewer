import { useCallback } from 'react';
import { useDocumentTabs, useRecentFiles, useUndoRedo } from '../hooks';
import { fileNameOf } from '../hooks/documentTabs/tabSession';
import type { RunBusy } from './useBusy';

interface UseDocumentsOptions {
  autoSaveEnabled: boolean;
  setIsHomeOpen: (open: boolean) => void;
  notify: (message: string) => void;
  runBusy: RunBusy;
}

/** Open documents together with their undo history and the recent-files list */
export function useDocuments({ autoSaveEnabled, setIsHomeOpen, notify, runBusy }: UseDocumentsOptions) {
  const recent = useRecentFiles();
  const history = useUndoRedo();
  const showEditor = useCallback(() => setIsHomeOpen(false), [setIsHomeOpen]);
  const showHome = useCallback(() => setIsHomeOpen(true), [setIsHomeOpen]);

  const documents = useDocumentTabs({
    onRecordEdit: history.recordEdit,
    onClearHistories: history.clearHistories,
    onAddToRecent: recent.addRecentDocument,
    onOpened: showEditor,
    onZeroTabs: showHome,
    onError: notify,
    autoSaveEnabled,
  });

  const { activeTabId, activeDocument, updateActiveContent, openFilePath: readAndOpen } = documents;
  const openFilePath = useCallback(
    (path: string) => runBusy(`Opening ${fileNameOf(path)}…`, () => readAndOpen(path)),
    [runBusy, readAndOpen]
  );

  const { undo: stepBack, redo: stepForward } = history;
  const applyHistory = useCallback((content: string) => updateActiveContent(content, false), [updateActiveContent]);

  const undo = useCallback(
    () => stepBack(activeTabId, activeDocument.content, applyHistory),
    [stepBack, activeTabId, activeDocument.content, applyHistory]
  );
  const redo = useCallback(
    () => stepForward(activeTabId, activeDocument.content, applyHistory),
    [stepForward, activeTabId, activeDocument.content, applyHistory]
  );

  return {
    ...recent,
    ...documents,
    openFilePath,
    undo,
    redo,
    canUndo: history.canUndo(activeTabId),
    canRedo: history.canRedo(activeTabId),
  };
}
