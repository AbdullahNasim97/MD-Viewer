import React from 'react';
import { ContextMenu, HomePage, ModalHost, Navbar, NoticeToast, WordStatusBar, WorkspaceLayout } from './components';
import { useGlobalKeybindings } from './hooks';

export const App: React.FC = () => {
  const { pendingChordText } = useGlobalKeybindings();

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-white dark:bg-surface text-neutral-900 dark:text-neutral-100 select-none">
      <Navbar />
      <WorkspaceLayout />
      <WordStatusBar chordStatusText={pendingChordText} />
      <HomePage />
      <ContextMenu />
      <ModalHost />
      <NoticeToast />
    </div>
  );
};
