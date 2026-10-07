import { useState, useCallback } from 'react';
import { RecentDocument } from '../types';

const STORAGE_RECENT_KEY = 'luminamd_recent_docs_v1';

export function useRecentFiles() {
  const [recentDocuments, setRecentDocuments] = useState<RecentDocument[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_RECENT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed
            .filter((item) => item && typeof item === 'object')
            .map((item) => ({
              name: item.name || (item.path ? item.path.split(/[/\\]/).pop() : 'Document.md') || 'Document.md',
              path: item.path || '',
              lastOpened: typeof item.lastOpened === 'number' ? item.lastOpened : Date.now(),
              size: typeof item.size === 'number' ? item.size : undefined,
            }))
            .filter((item) => Boolean(item.path));
        }
      }
    } catch {}
    return [];
  });

  const addRecentDocument = useCallback((doc: { name: string; path: string; size?: number }) => {
    if (!doc.path) return;
    setRecentDocuments((prev) => {
      const filtered = prev.filter((d) => d.path !== doc.path);
      const updated = [{ name: doc.name, path: doc.path, lastOpened: Date.now(), size: doc.size }, ...filtered].slice(0, 30);
      try {
        localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }, []);

  const removeFromRecent = useCallback((path: string) => {
    setRecentDocuments((prev) => {
      const updated = prev.filter((d) => d.path !== path);
      try {
        localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }, []);

  const clearRecent = useCallback(() => {
    setRecentDocuments([]);
    try {
      localStorage.removeItem(STORAGE_RECENT_KEY);
    } catch {}
  }, []);

  return {
    recentDocuments,
    addRecentDocument,
    removeFromRecent,
    clearRecent,
  };
}
