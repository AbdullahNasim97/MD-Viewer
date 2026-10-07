import { useState, useRef, useCallback } from 'react';
import { useViewer } from '../context/ViewerContext';
import { TemplateItem } from '../utils/templates';

export type HomeTab = 'home' | 'templates' | 'open' | 'recent';

export function useHomeHub() {
  const {
    tabs,
    isHomeOpen,
    setIsHomeOpen,
    openDocument,
    openWorkspaceFolder,
    createNewDocument,
    recentDocuments,
    removeFromRecent,
    clearRecent,
  } = useViewer();

  const [activeTab, setActiveTab] = useState<HomeTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dirInputRef = useRef<HTMLInputElement>(null);

  const handleOpenFile = () => fileInputRef.current?.click();
  const handleOpenFolder = () => dirInputRef.current?.click();

  const handleCreateDocument = () => {
    createNewDocument();
    setIsHomeOpen(false);
  };

  const handleSelectTemplate = (template: TemplateItem) => {
    openDocument({
      name: `${template.title}.${template.fileExtension}`,
      content: template.content,
    });
    setIsHomeOpen(false);
  };

  const handleExitOrBack = () => {
    if (tabs.length > 0) {
      setIsHomeOpen(false);
    }
  };

  return {
    tabs,
    isHomeOpen,
    setIsHomeOpen,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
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
  };
}
