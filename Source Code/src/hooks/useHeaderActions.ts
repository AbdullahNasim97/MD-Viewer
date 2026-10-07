import { useRef, useState, useCallback } from 'react';
import { useViewer } from '../context/ViewerContext';

export function useHeaderActions() {
  const {
    openDocument,
    openWorkspaceFolder,
    saveCurrentDocument,
    isCommentsOpen,
    setIsCommentsOpen,
    activeFileComments,
    isSearchOpen,
    setIsSearchOpen,
    theme,
    setTheme,
    setIsSettingsOpen,
    exportToPdf,
    exportToHtml,
    exportToDocx,
    isRightPanelOpen,
    setIsRightPanelOpen,
    rightPanelTab,
    setRightPanelTab,
  } = useViewer();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dirInputRef = useRef<HTMLInputElement>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const handleOpenFile = useCallback(async () => {
    try {
      if (window.electronAPI?.openFileDialog) {
        const openedFiles = await window.electronAPI.openFileDialog();
        if (openedFiles && openedFiles.length > 0) {
          openedFiles.forEach((file) => {
            if (file) {
              openDocument({
                name: file.name || 'Untitled.md',
                path: file.path,
                content: typeof file.content === 'string' ? file.content : '',
              });
            }
          });
        }
      } else {
        fileInputRef.current?.click();
      }
    } catch (err) {
      console.error('Failed to open file:', err);
    }
  }, [openDocument]);

  const handleOpenFolder = useCallback(async () => {
    try {
      if (window.electronAPI?.openDirectoryDialog) {
        await openWorkspaceFolder();
      } else {
        dirInputRef.current?.click();
      }
    } catch (err) {
      console.error('Failed to open workspace folder:', err);
      dirInputRef.current?.click();
    }
  }, [openWorkspaceFolder]);

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          openDocument({
            name: file.name,
            path: (file as any).path,
            content: content || '',
          });
        };
        reader.readAsText(file);
      });
      e.target.value = '';
    },
    [openDocument]
  );

  const handleDirInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      const firstFile = files[0];
      const relativePath = firstFile.webkitRelativePath || '';
      const folderName = relativePath.split('/')[0] || 'Project Folder';
      const rootPath = (firstFile as any).path
        ? (firstFile as any).path.replace(/[\/\\][^\/\\]+$/, '')
        : folderName;

      openWorkspaceFolder();
      e.target.value = '';
    },
    [openWorkspaceFolder]
  );

  const toggleInspector = useCallback(() => {
    setIsRightPanelOpen(!isRightPanelOpen);
  }, [isRightPanelOpen, setIsRightPanelOpen]);

  const unresolvedCount = activeFileComments.filter((c) => !c.resolved).length;

  return {
    fileInputRef,
    dirInputRef,
    showExportMenu,
    setShowExportMenu,
    showThemeMenu,
    setShowThemeMenu,
    handleOpenFile,
    handleOpenFolder,
    handleFileInputChange,
    handleDirInputChange,
    saveCurrentDocument,
    isCommentsOpen,
    setIsCommentsOpen,
    unresolvedCount,
    isSearchOpen,
    setIsSearchOpen,
    theme,
    setTheme,
    setIsSettingsOpen,
    exportToPdf,
    exportToHtml,
    exportToDocx,
    isRightPanelOpen,
    toggleInspector,
  };
}
