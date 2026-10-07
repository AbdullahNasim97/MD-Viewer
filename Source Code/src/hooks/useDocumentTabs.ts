import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { DocumentTab } from '../types';
import { SAMPLE_MARKDOWN } from '../utils/sampleData';

const STORAGE_TABS_KEY = 'luminamd_session_tabs_v1';
const STORAGE_ACTIVE_TAB_KEY = 'luminamd_active_tab_v1';

interface UseDocumentTabsOptions {
  onRecordEdit?: (tabId: string, prevContent: string) => void;
  onClearHistories?: (keepTabId: string) => void;
  onAddToRecent?: (doc: { name: string; path: string; size?: number }) => void;
  onZeroTabs?: () => void;
  autoSaveEnabled?: boolean;
}

export function useDocumentTabs({
  onRecordEdit,
  onClearHistories,
  onAddToRecent,
  onZeroTabs,
  autoSaveEnabled = true,
}: UseDocumentTabsOptions) {
  const defaultDoc: DocumentTab = {
    id: 'welcome-tab',
    name: 'welcome.md',
    content: SAMPLE_MARKDOWN,
    isDirty: false,
  };

  const [tabs, setTabs] = useState<DocumentTab[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TABS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
            .filter((t) => t && typeof t === 'object')
            .map((t, idx) => ({
              id: t.id || `tab-${idx}`,
              name: t.name || (t.path ? t.path.split(/[/\\]/).pop() : 'Document.md') || 'Document.md',
              path: t.path || undefined,
              content: typeof t.content === 'string' ? t.content : '',
              isDirty: Boolean(t.isDirty),
            }));
        }
      }
    } catch {}
    return [defaultDoc];
  });

  const [activeTabId, setActiveTabId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ACTIVE_TAB_KEY);
      if (saved) return saved;
    } catch {}
    return defaultDoc.id;
  });

  const [lastAutoSaveTime, setLastAutoSaveTime] = useState<number | null>(null);
  const [isAutoSaving, setIsAutoSaving] = useState<boolean>(false);

  // Persist open tabs and active tab to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TABS_KEY, JSON.stringify(tabs));
      localStorage.setItem(STORAGE_ACTIVE_TAB_KEY, activeTabId);
    } catch (err) {
      console.warn('Failed to persist session tabs:', err);
    }
  }, [tabs, activeTabId]);

  const activeDocument = useMemo<DocumentTab>(() => {
    if (tabs.length === 0) {
      return {
        id: '',
        name: 'No Document',
        content: '',
        isDirty: false,
      };
    }
    const found = tabs.find((t) => t.id === activeTabId) || tabs[0];
    return {
      ...found,
      name: found.name || (found.path ? found.path.split(/[/\\]/).pop() : 'Document.md') || 'Document.md',
      content: typeof found.content === 'string' ? found.content : '',
    };
  }, [tabs, activeTabId]);

  // Update window title if Electron is available
  useEffect(() => {
    if (window.electronAPI && activeDocument) {
      window.electronAPI.setTitle(activeDocument.name);
    }
  }, [activeDocument]);

  const openDocument = useCallback(
    (file: { name: string; content: string; path?: string }) => {
      setTabs((prevTabs) => {
        const existingIndex = file.path
          ? prevTabs.findIndex((t) => t.path === file.path)
          : prevTabs.findIndex((t) => t.name === file.name && !t.path);

        if (existingIndex !== -1) {
          const existing = prevTabs[existingIndex];
          setActiveTabId(existing.id);
          const updated = [...prevTabs];
          updated[existingIndex] = {
            ...existing,
            content: typeof file.content === 'string' ? file.content : existing.content,
            name: file.name,
            path: file.path,
          };
          return updated;
        }

        const newTab: DocumentTab = {
          id: 'tab-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
          name: file.name,
          path: file.path,
          content: typeof file.content === 'string' ? file.content : '',
          isDirty: false,
        };

        setActiveTabId(newTab.id);
        return [...prevTabs, newTab];
      });

      if (file.path && onAddToRecent) {
        onAddToRecent({ name: file.name, path: file.path });
      }
    },
    [onAddToRecent]
  );

  const closeTab = useCallback(
    (tabId: string) => {
      setTabs((prevTabs) => {
        const nextTabs = prevTabs.filter((t) => t.id !== tabId);
        if (nextTabs.length === 0) {
          setActiveTabId('');
          if (onZeroTabs) onZeroTabs();
          return [];
        }
        if (activeTabId === tabId) {
          setActiveTabId(nextTabs[nextTabs.length - 1].id);
        }
        return nextTabs;
      });
    },
    [activeTabId, onZeroTabs]
  );

  const closeOtherTabs = useCallback(
    (keepTabId: string) => {
      setTabs((prevTabs) => {
        const kept = prevTabs.filter((t) => t.id === keepTabId);
        if (kept.length > 0) {
          setActiveTabId(keepTabId);
          return kept;
        }
        return prevTabs;
      });
      if (onClearHistories) {
        onClearHistories(keepTabId);
      }
    },
    [onClearHistories]
  );

  const closeTabsToRight = useCallback(
    (targetTabId: string) => {
      setTabs((prevTabs) => {
        const targetIndex = prevTabs.findIndex((t) => t.id === targetTabId);
        if (targetIndex === -1) return prevTabs;
        const nextTabs = prevTabs.slice(0, targetIndex + 1);
        if (!nextTabs.some((t) => t.id === activeTabId)) {
          setActiveTabId(targetTabId);
        }
        return nextTabs;
      });
    },
    [activeTabId]
  );

  const createNewDocument = useCallback(() => {
    const newDoc: DocumentTab = {
      id: 'tab-' + Date.now(),
      name: `Document ${tabs.length + 1}.md`,
      content: `# New Document\n\nStart typing or use the Ribbon toolbar above to insert tables, headings, and formatting.`,
      isDirty: false,
    };
    setTabs((prev) => [...prev, newDoc]);
    setActiveTabId(newDoc.id);
  }, [tabs.length]);

  // Renaming detaches the tab from its file so a converted document
  // (e.g. .md -> .tex) is never autosaved over the original
  const renameTab = useCallback((tabId: string, name: string) => {
    setTabs((prev) =>
      prev.map((t) => (t.id === tabId ? { ...t, name, path: undefined, isDirty: true } : t))
    );
  }, []);

  const updateActiveContent = useCallback(
    (newContent: string, pushToHistory = true) => {
      const currentTab = tabs.find((t) => t.id === activeTabId);
      const prevContent = currentTab?.content ?? activeDocument.content;

      if (prevContent === newContent) return;

      if (pushToHistory && onRecordEdit) {
        onRecordEdit(activeTabId, prevContent);
      }

      setTabs((prev) =>
        prev.map((t) => (t.id === activeTabId ? { ...t, content: newContent, isDirty: true } : t))
      );
    },
    [activeTabId, tabs, activeDocument.content, onRecordEdit]
  );

  const saveCurrentDocument = useCallback(
    async (saveAs = false): Promise<boolean> => {
      if (window.electronAPI) {
        if (saveAs || !activeDocument.path) {
          const res = await window.electronAPI.saveFileAs({
            defaultName: activeDocument.name,
            content: activeDocument.content,
          });
          if (res.success && res.path && res.name) {
            const savedName = res.name;
            const savedPath = res.path;
            if (onAddToRecent) onAddToRecent({ name: savedName, path: savedPath });
            setTabs((prev) =>
              prev.map((t) =>
                t.id === activeTabId ? { ...t, path: savedPath, name: savedName, isDirty: false } : t
              )
            );
            return true;
          }
        } else {
          const res = await window.electronAPI.saveFile({
            filePath: activeDocument.path,
            content: activeDocument.content,
          });
          if (res.success) {
            if (onAddToRecent) onAddToRecent({ name: activeDocument.name, path: activeDocument.path });
            setTabs((prev) =>
              prev.map((t) => (t.id === activeTabId ? { ...t, isDirty: false } : t))
            );
            return true;
          }
        }
      } else {
        const blob = new Blob([activeDocument.content], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = activeDocument.name;
        a.click();
        URL.revokeObjectURL(url);
        setTabs((prev) =>
          prev.map((t) => (t.id === activeTabId ? { ...t, isDirty: false } : t))
        );
        return true;
      }
      return false;
    },
    [activeDocument, activeTabId, onAddToRecent]
  );

  // Auto-Save Effect
  useEffect(() => {
    if (!autoSaveEnabled || !activeDocument?.isDirty || !activeDocument?.path) {
      return;
    }

    const timer = setTimeout(async () => {
      if (window.electronAPI && activeDocument.path) {
        setIsAutoSaving(true);
        try {
          const res = await window.electronAPI.saveFile({
            filePath: activeDocument.path,
            content: activeDocument.content,
          });
          if (res.success) {
            setTabs((prev) =>
              prev.map((t) => (t.id === activeTabId ? { ...t, isDirty: false } : t))
            );
            setLastAutoSaveTime(Date.now());
          }
        } catch (err) {
          console.error('Auto-save error:', err);
        } finally {
          setIsAutoSaving(false);
        }
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [activeDocument?.content, activeDocument?.isDirty, activeDocument?.path, activeTabId, autoSaveEnabled]);

  return {
    tabs,
    setTabs,
    activeTabId,
    setActiveTabId,
    activeDocument,
    openDocument,
    closeTab,
    closeOtherTabs,
    closeTabsToRight,
    createNewDocument,
    renameTab,
    updateActiveContent,
    saveCurrentDocument,
    lastAutoSaveTime,
    isAutoSaving,
  };
}
