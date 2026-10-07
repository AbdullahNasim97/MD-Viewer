import React from 'react';
import { FolderOpen, FolderTree, Save, Search, Settings, PanelRight } from 'lucide-react';
import { useHeaderActions } from '../../hooks/useHeaderActions';
import { ThemeDropdown } from './ThemeDropdown';
import { ExportDropdown } from './ExportDropdown';

export const HeaderActions: React.FC = () => {
  const {
    fileInputRef, dirInputRef, handleOpenFile, handleOpenFolder, handleFileInputChange, handleDirInputChange,
    saveCurrentDocument, isSearchOpen, setIsSearchOpen, theme, setTheme, setIsSettingsOpen,
    exportToPdf, exportToHtml, exportToDocx, isRightPanelOpen, toggleInspector,
  } = useHeaderActions();

  return (
    <div className="flex items-center space-x-1 shrink-0 no-drag">
      <input type="file" ref={fileInputRef} onChange={handleFileInputChange} className="hidden" multiple />
      <input type="file" ref={dirInputRef} onChange={handleDirInputChange} className="hidden" />

      <button onClick={handleOpenFile} className="no-drag flex items-center space-x-1 px-2 py-1 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-[#1f242e] rounded transition-colors" title="Open File (Ctrl+O)">
        <FolderOpen className="w-3.5 h-3.5 stroke-[1.75]" />
        <span className="hidden xl:inline text-[11px]">Open</span>
      </button>

      <button onClick={handleOpenFolder} className="no-drag p-1.5 rounded text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-[#1f242e] transition-colors" title="Open Folder (Ctrl+Shift+O)">
        <FolderTree className="w-3.5 h-3.5 stroke-[1.75] text-amber-600 dark:text-amber-400" />
      </button>

      <button onClick={() => saveCurrentDocument(false)} className="no-drag p-1.5 rounded text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-[#1f242e] transition-colors" title="Save (Ctrl+S)">
        <Save className="w-3.5 h-3.5 stroke-[1.75]" />
      </button>

      <div className="w-px h-3.5 bg-neutral-200 dark:bg-[#252a36] my-auto mx-0.5" />

      <button onClick={() => setIsSearchOpen(!isSearchOpen)} title="Find in Doc (Ctrl+F)" className={`no-drag p-1.5 rounded transition-colors ${isSearchOpen ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-900 dark:text-white' : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-[#1f242e]'}`}>
        <Search className="w-3.5 h-3.5 stroke-[1.75]" />
      </button>

      <button onClick={toggleInspector} title="Toggle Inspector Dock (Alt+P)" className={`no-drag p-1.5 rounded transition-colors ${isRightPanelOpen ? 'bg-neutral-200 dark:bg-neutral-700 text-blue-600 dark:text-blue-400 font-semibold' : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-[#1f242e]'}`}>
        <PanelRight className="w-3.5 h-3.5 stroke-[1.75]" />
      </button>

      <ThemeDropdown theme={theme} onThemeChange={setTheme} />
      <ExportDropdown onExportPdf={exportToPdf} onExportDocx={exportToDocx} onExportHtml={exportToHtml} onSaveAs={() => saveCurrentDocument(true)} />

      <button onClick={() => setIsSettingsOpen(true)} title="Settings (Ctrl+,)" className="no-drag p-1.5 rounded text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-[#1f242e] transition-colors">
        <Settings className="w-3.5 h-3.5 stroke-[1.75]" />
      </button>
    </div>
  );
};
