import React from 'react';
import { useHomeHub } from '../../hooks/useHomeHub';
import { AppLogo } from '../common/AppLogo';
import { TitlebarControls } from '../common/TitlebarControls';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { HomeSidebar } from './HomeSidebar';
import { QuickStartGrid } from './QuickStartGrid';
import { RecentFilesTable } from './RecentFilesTable';
import { TemplatesGallery } from './TemplatesGallery';
import { TEMPLATES } from '../../utils/templates';

export const HomePage: React.FC = () => {
  const {
    tabs,
    isHomeOpen,
    setIsHomeOpen,
    activeTab,
    setActiveTab,
    fileInputRef,
    dirInputRef,
    recentDocuments,
    handleOpenFile,
    handleOpenFolder,
    handleCreateDocument,
    handleSelectTemplate,
    handleExitOrBack,
    removeFromRecent,
    clearRecent,
    openDocument,
  } = useHomeHub();

  if (!isHomeOpen) return null;

  return (
    <ErrorBoundary fallbackTitle="Home Hub Error" onReset={() => setIsHomeOpen(false)}>
      <div className="fixed inset-0 z-50 bg-[#f8f9fa] dark:bg-[#0f1115] text-neutral-900 dark:text-neutral-100 flex flex-col select-none animate-fadeIn">
        <input type="file" ref={fileInputRef} onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            const r = new FileReader();
            r.onload = () => { openDocument({ name: file.name, path: (file as any).path, content: (r.result as string) || '' }); setIsHomeOpen(false); };
            r.readAsText(file);
          }
        }} className="hidden" />
        <input type="file" ref={dirInputRef} onChange={() => {}} className="hidden" />

        <div className="h-9.5 border-b border-neutral-200/80 dark:border-[#222732] bg-white dark:bg-[#151821] flex items-center justify-between px-3 shrink-0 app-drag">
          <div className="flex items-center space-x-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            <AppLogo size={16} showText={false} />
            <span>Lumina Document Studio</span>
          </div>
          <TitlebarControls />
        </div>

        <div className="flex-1 flex overflow-hidden">
          <HomeSidebar activeTab={activeTab} onTabChange={setActiveTab} onBackOrExit={handleExitOrBack} hasOpenTabs={tabs.length > 0} />

          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
              {activeTab === 'home' && (
                <>
                  <div className="mb-6">
                    <h2 className="text-xl font-bold tracking-tight mb-1">Welcome to Lumina</h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">Minimalist Markdown & LaTeX Technical Document Studio</p>
                  </div>
                  <QuickStartGrid onNewDoc={handleCreateDocument} onOpenFile={handleOpenFile} onOpenFolder={handleOpenFolder} />
                  <div className="mt-8">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-3">Recent Documents</h3>
                    <RecentFilesTable recentDocuments={recentDocuments} onOpenDocument={(doc) => { openDocument({ name: doc.name, path: doc.path, content: '' }); setIsHomeOpen(false); }} onRemoveFromRecent={removeFromRecent} onClearRecent={clearRecent} />
                  </div>
                </>
              )}
              {activeTab === 'templates' && (
                <div>
                  <h2 className="text-lg font-bold mb-4">Document Templates</h2>
                  <TemplatesGallery onSelectTemplate={handleSelectTemplate} />
                </div>
              )}
              {activeTab === 'recent' && (
                <div>
                  <h2 className="text-lg font-bold mb-4">Recent Documents</h2>
                  <RecentFilesTable recentDocuments={recentDocuments} onOpenDocument={(doc) => { openDocument({ name: doc.name, path: doc.path, content: '' }); setIsHomeOpen(false); }} onRemoveFromRecent={removeFromRecent} onClearRecent={clearRecent} />
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  );
};
