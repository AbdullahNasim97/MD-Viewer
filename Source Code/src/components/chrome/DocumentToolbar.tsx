import React from 'react';
import { PanelLeft, Search } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { IconButton } from '../ui/IconButton';
import { FormatTools } from './FormatTools';
import { ViewSwitch } from './ViewSwitch';

/** The one toolbar: sidebar, writing tools, find and view */
export const DocumentToolbar: React.FC = () => {
  const { viewMode, isRightPanelOpen, setIsRightPanelOpen, isSearchOpen, setIsSearchOpen, openSearch } = useViewer();

  return (
    <div className="no-print h-9 shrink-0 flex items-center gap-2 px-2 bg-chrome border-b border-edge select-none">
      <IconButton
        icon={<PanelLeft className="w-4 h-4" />}
        isActive={isRightPanelOpen}
        onClick={() => setIsRightPanelOpen(!isRightPanelOpen)}
        tooltip="Sidebar (Alt+P)"
      />
      <div className="flex-1 min-w-0">{viewMode !== 'continuous' && <FormatTools />}</div>
      <IconButton
        icon={<Search className="w-4 h-4" />}
        isActive={isSearchOpen}
        onClick={() => (isSearchOpen ? setIsSearchOpen(false) : openSearch())}
        tooltip="Find in document (Ctrl+F)"
      />
      <ViewSwitch />
    </div>
  );
};
