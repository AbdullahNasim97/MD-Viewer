import { useState, useRef, useCallback } from 'react';

interface TabHistory {
  past: string[];
  future: string[];
}

export function useUndoRedo(activeTabId: string) {
  const [historyByTabId, setHistoryByTabId] = useState<Record<string, TabHistory>>({});
  const lastEditTimeRef = useRef<number>(0);
  const baselineSnapshotRef = useRef<string | null>(null);

  const canUndo = (historyByTabId[activeTabId]?.past.length || 0) > 0;
  const canRedo = (historyByTabId[activeTabId]?.future.length || 0) > 0;

  const recordEdit = useCallback(
    (tabId: string, prevContent: string) => {
      const now = Date.now();
      const timeSinceLastEdit = now - lastEditTimeRef.current;

      if (timeSinceLastEdit > 800 || baselineSnapshotRef.current === null) {
        baselineSnapshotRef.current = prevContent;
        setHistoryByTabId((prev) => {
          const tabHistory = prev[tabId] || { past: [], future: [] };
          return {
            ...prev,
            [tabId]: {
              past: [...tabHistory.past.slice(-29), prevContent],
              future: [],
            },
          };
        });
      }
      lastEditTimeRef.current = now;
    },
    []
  );

  const undo = useCallback(
    (currentContent: string, onApply: (content: string) => void) => {
      const tabHistory = historyByTabId[activeTabId] || { past: [], future: [] };
      if (tabHistory.past.length === 0) return;

      const previous = tabHistory.past[tabHistory.past.length - 1];
      const newPast = tabHistory.past.slice(0, -1);

      baselineSnapshotRef.current = null;
      lastEditTimeRef.current = 0;

      setHistoryByTabId((prev) => ({
        ...prev,
        [activeTabId]: {
          past: newPast,
          future: [currentContent, ...tabHistory.future.slice(-29)],
        },
      }));

      onApply(previous);
    },
    [activeTabId, historyByTabId]
  );

  const redo = useCallback(
    (currentContent: string, onApply: (content: string) => void) => {
      const tabHistory = historyByTabId[activeTabId] || { past: [], future: [] };
      if (tabHistory.future.length === 0) return;

      const next = tabHistory.future[0];
      const newFuture = tabHistory.future.slice(1);

      baselineSnapshotRef.current = null;
      lastEditTimeRef.current = 0;

      setHistoryByTabId((prev) => ({
        ...prev,
        [activeTabId]: {
          past: [...tabHistory.past.slice(-29), currentContent],
          future: newFuture,
        },
      }));

      onApply(next);
    },
    [activeTabId, historyByTabId]
  );

  const clearOtherHistories = useCallback((keepTabId: string) => {
    setHistoryByTabId((prev) => {
      const copy: Record<string, TabHistory> = {};
      if (prev[keepTabId]) copy[keepTabId] = prev[keepTabId];
      return copy;
    });
  }, []);

  return {
    canUndo,
    canRedo,
    recordEdit,
    undo,
    redo,
    clearOtherHistories,
  };
}
