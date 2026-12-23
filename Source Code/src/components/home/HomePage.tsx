import React from 'react';
import { useHomeHub } from '../../hooks/useHomeHub';
import { BUILT_IN_TEMPLATES } from '../../templates';
import { AppLogo } from '../common/AppLogo';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { TitlebarControls } from '../common/TitlebarControls';
import { RecentFilesTable } from './RecentFilesTable';
import { StartActions } from './StartActions';
import { TemplatesGallery } from './TemplatesGallery';

export const HomePage: React.FC = () => {
  const {
    tabs, isHomeOpen, setIsHomeOpen, recentDocuments, removeFromRecent, clearRecent,
    openFileDialog, openFilePath, openWorkspaceFolder, createNewDocument, openTemplate,
  } = useHomeHub();

  if (!isHomeOpen) return null;

  const closeHome = () => tabs.length > 0 && setIsHomeOpen(false);
  const newArticle = () => openTemplate(BUILT_IN_TEMPLATES.find((t) => t.id === 'blank-tex')!);

  return (
    <ErrorBoundary fallbackTitle="The start page could not be shown" onReset={closeHome}>
      <div className="fixed inset-0 z-40 bg-panel text-ink flex flex-col select-none animate-fadeIn">
        <div className="h-9 shrink-0 flex items-center gap-4 pl-3 bg-chrome border-b border-edge app-drag">
          <AppLogo />
          {tabs.length > 0 && (
            <button onClick={closeHome} className="no-drag h-6 px-2 rounded-xs text-xs hover:bg-edge/60">
              Return to document (Esc)
            </button>
          )}
          <span className="flex-1" />
          <TitlebarControls />
        </div>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-8 py-10 grid gap-x-12 gap-y-10 md:grid-cols-[13rem_1fr]">
            <StartActions
              onNewDocument={createNewDocument}
              onNewArticle={newArticle}
              onOpenFile={openFileDialog}
              onOpenFolder={openWorkspaceFolder}
            />
            <div className="min-w-0 space-y-10">
              <RecentFilesTable
                recentDocuments={recentDocuments}
                onOpenDocument={(doc) => openFilePath(doc.path)}
                onRemoveFromRecent={removeFromRecent}
                onClearRecent={clearRecent}
              />
              <TemplatesGallery onSelectTemplate={openTemplate} />
            </div>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  );
};
