import React from 'react';
import { useViewer } from '../../context/ViewerContext';
import { AppLogo } from '../common/AppLogo';
import { TitlebarControls } from '../common/TitlebarControls';
import { MenuBar } from '../chrome/MenuBar';

/** Title bar: name, menus, the open document and the window controls */
export const Navbar: React.FC = () => {
  const { setIsHomeOpen, activeDocument, setActiveModal } = useViewer();

  return (
    <header className="titlebar-drag-region no-print relative h-9 shrink-0 flex items-center pl-3 gap-3 bg-chrome border-b border-edge select-none z-30">
      <button onClick={() => setIsHomeOpen(true)} title="Start page" className="no-drag shrink-0">
        <AppLogo />
      </button>
      <MenuBar />
      <span className="flex-1 min-w-0 truncate text-center text-xs text-muted" title={activeDocument.path}>
        {activeDocument.name}
      </span>
      <button
        onClick={() => setActiveModal('commandPalette')}
        title="Search files, commands and headings"
        className="no-drag h-6 w-44 shrink-0 flex items-center justify-between px-2 rounded-xs border border-edge bg-panel text-2xs text-muted hover:border-accent"
      >
        <span>Search</span>
        <span>Ctrl+P</span>
      </button>
      <TitlebarControls />
    </header>
  );
};
