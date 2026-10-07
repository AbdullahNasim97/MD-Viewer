import React from 'react';
import {
  Navbar,
  WorkspaceLayout,
  WordStatusBar,
  ContextMenu,
  HomePage,
  ModalHost,
} from './components';
import { useGlobalKeybindings } from './hooks';

export const App: React.FC = () => {
  // Centralized VS Code-grade keybinding registry and chord state machine
  const { pendingChordText } = useGlobalKeybindings();

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-white dark:bg-[#121417] text-gray-900 dark:text-gray-100 select-none transition-colors border border-gray-200/60 dark:border-[#282d37]">
      {/* Top Application Navbar (Frameless Header, Tabs, Context Hub, Actions, Window Controls) */}
      <Navbar />

      
      {/* Main Workspace Area (Editing Surfaces, Split Studio, Drag & Drop, Side Panels) */}
      <WorkspaceLayout />

      {/* Bottom Status Bar with Live Chord Pending Status */}
      <WordStatusBar chordStatusText={pendingChordText} />

      {/* Desktop Context Menu & Home Hub */}
      <ContextMenu />
      <HomePage />

      {/* Unified Application Modal Host */}
      <ModalHost />
    </div>
  );
};
