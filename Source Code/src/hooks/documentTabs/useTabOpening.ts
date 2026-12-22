import { MutableRefObject, useCallback, useEffect } from 'react';
import { pickFiles } from '../../utils/pickFiles';
import { fileNameOf, isSamePath } from './tabSession';
import { nextUntitledName, OpenableFile, openInTabs, TabsState } from './tabOperations';

interface UseTabOpeningOptions {
  stateRef: MutableRefObject<TabsState>;
  update: (change: (prev: TabsState) => TabsState) => void;
  onAddToRecent?: (doc: { name: string; path: string }) => void;
  onOpened?: () => void;
  onError?: (message: string) => void;
}

const NEW_DOCUMENT = '# New Document\n\n';

export function useTabOpening({ stateRef, update, onAddToRecent, onOpened, onError }: UseTabOpeningOptions) {
  const openDocument = useCallback(
    (file: OpenableFile) => {
      update((prev) => openInTabs(prev, file));
      if (file.path) onAddToRecent?.({ name: file.name, path: file.path });
      onOpened?.();
    },
    [update, onAddToRecent, onOpened]
  );

  /** Opens a file by path, always reading its content from disk */
  const openFilePath = useCallback(
    async (path: string): Promise<boolean> => {
      const existing = stateRef.current.tabs.find((t) => isSamePath(t.path, path));
      if (existing) {
        update((prev) => ({ ...prev, activeTabId: existing.id }));
        onOpened?.();
        return true;
      }
      const result = await window.electronAPI?.readFile(path);
      if (result?.success) {
        openDocument({ name: result.name, path: result.path, content: result.content });
        return true;
      }
      onError?.(`Could not open "${fileNameOf(path)}": ${result?.error ?? 'files can only be opened in the desktop app'}`);
      return false;
    },
    [stateRef, update, openDocument, onOpened, onError]
  );

  /** Opens files from a drop or a file input, keeping their path on disk when there is one */
  const openFiles = useCallback(
    async (files: File[]) => {
      for (const file of files) {
        const result = await window.electronAPI?.readDroppedFile(file);
        if (result?.success) openDocument({ name: result.name, path: result.path, content: result.content });
        else if (result) onError?.(`Could not open "${file.name}": ${result.error}`);
        else openDocument({ name: file.name, content: (await file.text()).replace(/\r\n?/g, '\n') });
      }
    },
    [openDocument, onError]
  );

  const openFileDialog = useCallback(async () => {
    if (window.electronAPI) (await window.electronAPI.openFileDialog())?.forEach(openDocument);
    else await openFiles(await pickFiles());
  }, [openDocument, openFiles]);

  const createNewDocument = useCallback(
    () => openDocument({ name: nextUntitledName(stateRef.current.tabs), content: NEW_DOCUMENT }),
    [openDocument, stateRef]
  );

  // Restored tabs hold the content from the last session, so refresh the clean ones from disk
  useEffect(() => {
    stateRef.current.tabs.forEach(async ({ id, path, isDirty }) => {
      if (!path || isDirty) return;
      const result = await window.electronAPI?.readFile(path, { silent: true });
      if (!result?.success) return;
      update((prev) => ({
        ...prev,
        tabs: prev.tabs.map((t) => (t.id === id && !t.isDirty ? { ...t, content: result.content } : t)),
      }));
    });
  }, [stateRef, update]);

  return { openDocument, openFilePath, openFiles, openFileDialog, createNewDocument };
}
