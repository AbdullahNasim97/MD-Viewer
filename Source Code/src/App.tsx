import React from 'react';
import { ContextMenu, HomePage, ModalHost, Navbar, NoticeToast, WordStatusBar, WorkspaceLayout } from './components';
import { BusyIndicator } from './components/common/BusyIndicator';
import { DocumentToolbar } from './components/chrome/DocumentToolbar';
import { useGlobalKeybindings } from './hooks';

export const App: React.FC = () => {
  const { pendingChordText } = useGlobalKeybindings();

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-chrome text-ink select-none">
      <Navbar />
      <DocumentToolbar />
      <WorkspaceLayout />
      <WordStatusBar chordStatusText={pendingChordText} />
      <HomePage />
      <ContextMenu />
      <ModalHost />
      <NoticeToast />
      <BusyIndicator />
    </div>
  );
};
