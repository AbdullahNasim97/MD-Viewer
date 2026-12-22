import React from 'react';
import { FolderOpen, FolderTree, PanelRight, Save, Search, Settings } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { IconButton } from '../ui/IconButton';
import { ExportDropdown } from './ExportDropdown';
import { ThemeDropdown } from './ThemeDropdown';

const ICON = 'w-3.5 h-3.5';

export const HeaderActions: React.FC = () => {
  const {
    openFileDialog, openWorkspaceFolder, saveCurrentDocument, isSearchOpen, setIsSearchOpen, openSearch,
    isRightPanelOpen, setIsRightPanelOpen, setIsSettingsOpen,
  } = useViewer();

  return (
    <div className="flex items-center gap-0.5 shrink-0 no-drag">
      <IconButton icon={<FolderOpen className={ICON} />} onClick={openFileDialog} tooltip="Open file (Ctrl+O)" />
      <IconButton icon={<FolderTree className={ICON} />} onClick={openWorkspaceFolder} tooltip="Open folder (Ctrl+Shift+O)" />
      <IconButton icon={<Save className={ICON} />} onClick={() => saveCurrentDocument(false)} tooltip="Save (Ctrl+S)" />
      <div className="w-px h-3.5 bg-neutral-200 dark:bg-line mx-1" />
      <IconButton
        icon={<Search className={ICON} />}
        isActive={isSearchOpen}
        onClick={() => (isSearchOpen ? setIsSearchOpen(false) : openSearch())}
        tooltip="Find in document (Ctrl+F)"
      />
      <IconButton
        icon={<PanelRight className={ICON} />}
        isActive={isRightPanelOpen}
        onClick={() => setIsRightPanelOpen(!isRightPanelOpen)}
        tooltip="Toggle inspector (Alt+P)"
      />
      <ThemeDropdown />
      <ExportDropdown />
      <IconButton icon={<Settings className={ICON} />} onClick={() => setIsSettingsOpen(true)} tooltip="Settings (Ctrl+,)" />
    </div>
  );
};
