import { useState, useEffect, useCallback } from 'react';
import { OpenDirectoryResult, DocumentTab, RightPanelTab } from '../types';
import { downloadZipFile, ZipFileEntry } from '../utils/zipUtils';

export interface UseWorkspaceProjectOptions {
  tabs: DocumentTab[];
  activeDocument: DocumentTab;
  openDocument: (file: { name: string; content: string; path?: string }) => void;
  setIsRightPanelOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  setRightPanelTab: (tab: RightPanelTab) => void;
}

export function useWorkspaceProject({
  tabs,
  activeDocument,
  openDocument,
  setIsRightPanelOpen,
  setRightPanelTab,
}: UseWorkspaceProjectOptions) {
  const [workspaceProject, setWorkspaceProject] = useState<OpenDirectoryResult | null>(null);

  // Overleaf Project Source ZIP Exporter
  const downloadProjectZip = useCallback(() => {
    const entries: ZipFileEntry[] = [];

    // Add all open tabs
    tabs.forEach((tab) => {
      entries.push({
        name: tab.name || 'document.tex',
        data: tab.content,
      });
    });

    // Ensure active document is included
    if (!entries.some((e) => e.name === activeDocument.name)) {
      entries.push({
        name: activeDocument.name || 'main.tex',
        data: activeDocument.content,
      });
    }

    const baseName =
      workspaceProject?.folderName ||
      activeDocument.name.replace(/\.[^/.]+$/, '') ||
      'project-source';
    downloadZipFile(baseName, entries);
  }, [tabs, activeDocument, workspaceProject]);

  // Open directory via Electron IPC
  const openWorkspaceFolder = useCallback(async () => {
    try {
      if (window.electronAPI?.openDirectoryDialog) {
        const res = await window.electronAPI.openDirectoryDialog();
        if (res && res.folderPath) {
          setWorkspaceProject(res);
          setIsRightPanelOpen(true);
          setRightPanelTab('explorer');
          const priorityFile =
            res.files?.find((f: any) =>
              /^(main\.tex|index\.tex|paper\.tex|README\.md|readme\.md)$/i.test(f.name)
            ) || res.files?.[0];

          if (priorityFile && window.electronAPI.readFile) {
            const readRes = await window.electronAPI.readFile(priorityFile.path);
            if (readRes && readRes.success) {
              openDocument({
                name: readRes.name,
                path: readRes.path,
                content: readRes.content,
              });
            }
          }
        }
      }
    } catch (err) {
      console.error('Failed to open workspace folder:', err);
    }
  }, [openDocument, setIsRightPanelOpen, setRightPanelTab]);

  // Listen for files opened by Windows Explorer / OS via Electron IPC
  useEffect(() => {
    if (window.electronAPI?.onFileOpenedFromSystem) {
      const cleanup = window.electronAPI.onFileOpenedFromSystem((openedFile) => {
        openDocument({
          name: openedFile.name,
          path: openedFile.path,
          content: openedFile.content,
        });
      });
      return cleanup;
    }
  }, [openDocument]);

  return {
    workspaceProject,
    setWorkspaceProject,
    openWorkspaceFolder,
    downloadProjectZip,
  };
}
