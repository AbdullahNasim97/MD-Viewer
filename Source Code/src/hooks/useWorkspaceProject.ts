import { useState, useEffect, useCallback } from 'react';
import { OpenDirectoryResult, DocumentTab, RightPanelTab } from '../types';
import { downloadZipFile } from '../utils/zipUtils';

export interface UseWorkspaceProjectOptions {
  tabs: DocumentTab[];
  activeDocument: DocumentTab;
  openDocument: (file: { name: string; content: string; path?: string }) => void;
  openFilePath: (path: string) => Promise<boolean>;
  showInspectorTab: (tab: RightPanelTab) => void;
  notify: (message: string) => void;
}

const MAIN_FILE_RE = /^(main\.tex|index\.tex|paper\.tex|README\.md)$/i;

/** Distinct entry names, so two open tabs called main.tex don't overwrite each other */
function zipEntries(tabs: DocumentTab[]) {
  const used = new Set<string>();
  return tabs.map(({ name, content }) => {
    let entryName = name || 'document.tex';
    for (let n = 2; used.has(entryName.toLowerCase()); n++) entryName = name.replace(/(\.[^.]*)?$/, ` (${n})$1`);
    used.add(entryName.toLowerCase());
    return { name: entryName, data: content };
  });
}

export function useWorkspaceProject({
  tabs,
  activeDocument,
  openDocument,
  openFilePath,
  showInspectorTab,
  notify,
}: UseWorkspaceProjectOptions) {
  const [workspaceProject, setWorkspaceProject] = useState<OpenDirectoryResult | null>(null);
  const [isReadingFolder, setIsReadingFolder] = useState(false);

  const downloadProjectZip = useCallback(() => {
    const baseName = workspaceProject?.folderName || activeDocument.name.replace(/\.[^/.]+$/, '') || 'project-source';
    downloadZipFile(baseName, zipEntries(tabs));
  }, [tabs, activeDocument.name, workspaceProject]);

  const openWorkspaceFolder = useCallback(async () => {
    if (!window.electronAPI) {
      notify('Folders can only be opened in the desktop app.');
      return;
    }
    const stopListening = window.electronAPI.onFolderReading(() => {
      setIsReadingFolder(true);
      showInspectorTab('explorer');
    });
    const folder = await window.electronAPI.openDirectoryDialog().finally(() => {
      stopListening();
      setIsReadingFolder(false);
    });
    if (!folder) return;
    if (folder.error) {
      notify(`Could not open the folder: ${folder.error}`);
      return;
    }
    setWorkspaceProject(folder);
    showInspectorTab('explorer');
    const mainFile = folder.files.find((f) => MAIN_FILE_RE.test(f.name));
    if (mainFile) await openFilePath(mainFile.path);
  }, [openFilePath, showInspectorTab, notify]);

  // Files opened from Windows Explorer while the app is running or starting
  useEffect(() => window.electronAPI?.onFileOpenedFromSystem(openDocument), [openDocument]);

  return { workspaceProject, isReadingFolder, openWorkspaceFolder, downloadProjectZip };
}
