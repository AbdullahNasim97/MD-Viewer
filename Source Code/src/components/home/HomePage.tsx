import React from 'react';
import { useHomeHub } from '../../hooks/useHomeHub';
import { AppLogo } from '../common/AppLogo';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { TitlebarControls } from '../common/TitlebarControls';
import { HomeSidebar } from './HomeSidebar';
import { QuickStartGrid } from './QuickStartGrid';
import { RecentFilesTable } from './RecentFilesTable';
import { TemplatesGallery } from './TemplatesGallery';

export const HomePage: React.FC = () => {
  const {
    tabs, isHomeOpen, setIsHomeOpen, activeTab, setActiveTab, recentDocuments, removeFromRecent, clearRecent,
    openFileDialog, openFilePath, openWorkspaceFolder, createNewDocument, openTemplate,
  } = useHomeHub();

  if (!isHomeOpen) return null;

  const closeHome = () => tabs.length > 0 && setIsHomeOpen(false);
  const recentFiles = (
    <RecentFilesTable
      recentDocuments={recentDocuments}
      onOpenDocument={(doc) => openFilePath(doc.path)}
      onRemoveFromRecent={removeFromRecent}
      onClearRecent={clearRecent}
      onOpenFile={openFileDialog}
    />
  );

  return (
    <ErrorBoundary fallbackTitle="Home Error" onReset={closeHome}>
      <div className="fixed inset-0 z-40 bg-neutral-50 dark:bg-canvas text-neutral-900 dark:text-neutral-100 flex flex-col select-none animate-fadeIn">
        <div className="h-9.5 border-b border-neutral-200 dark:border-line bg-white dark:bg-surface flex items-center justify-between pl-3 shrink-0 app-drag">
          <AppLogo size={18} />
          <TitlebarControls />
        </div>

        <div className="flex-1 flex overflow-hidden">
          <HomeSidebar activeTab={activeTab} onTabChange={setActiveTab} onBack={closeHome} hasOpenTabs={tabs.length > 0} />
          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
              {activeTab === 'home' && (
                <>
                  <h1 className="text-xl font-bold tracking-tight mb-1">Welcome to Lumina</h1>
                  <p className="text-xs text-muted mb-6">Write, preview and export Markdown and LaTeX documents.</p>
                  <QuickStartGrid onNewDoc={createNewDocument} onOpenFile={openFileDialog} onOpenFolder={openWorkspaceFolder} />
                  <h2 className="text-sm font-semibold mt-8 mb-3">Recent documents</h2>
                  {recentFiles}
                </>
              )}
              {activeTab === 'templates' && (
                <>
                  <h1 className="text-lg font-bold mb-4">Templates</h1>
                  <TemplatesGallery onSelectTemplate={openTemplate} />
                </>
              )}
              {activeTab === 'recent' && (
                <>
                  <h1 className="text-lg font-bold mb-4">Recent documents</h1>
                  {recentFiles}
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  );
};
