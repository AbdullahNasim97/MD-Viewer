import { useCallback, useRef, useState } from 'react';

interface TabHistory {
  past: string[];
  future: string[];
}

const MAX_ENTRIES = 100;
const TYPING_PAUSE_MS = 800;
const EMPTY: TabHistory = { past: [], future: [] };

/** Per-tab undo and redo. Characters typed less than 800 ms apart are undone as one step. */
export function useUndoRedo() {
  const [histories, setHistories] = useState<Record<string, TabHistory>>({});
  const historiesRef = useRef(histories);
  const lastEditRef = useRef<Record<string, number>>({});

  const store = useCallback((next: Record<string, TabHistory>) => {
    historiesRef.current = next;
    setHistories(next);
  }, []);

  const recordEdit = useCallback(
    (tabId: string, previous: string, next: string) => {
      const now = Date.now();
      const history = historiesRef.current[tabId] ?? EMPTY;
      const isTyping = Math.abs(next.length - previous.length) === 1;
      const isNewStep = !isTyping || now - (lastEditRef.current[tabId] ?? 0) > TYPING_PAUSE_MS;
      // An action such as Bold is its own step, and so is what is typed after it
      lastEditRef.current[tabId] = isTyping ? now : 0;
      if (!isNewStep && history.future.length === 0) return;
      const past = isNewStep ? [...history.past, previous].slice(-MAX_ENTRIES) : history.past;
      store({ ...historiesRef.current, [tabId]: { past, future: [] } });
    },
    [store]
  );

  const undo = useCallback(
    (tabId: string, current: string, apply: (content: string) => void) => {
      const { past, future } = historiesRef.current[tabId] ?? EMPTY;
      if (past.length === 0) return;
      lastEditRef.current[tabId] = 0;
      store({ ...historiesRef.current, [tabId]: { past: past.slice(0, -1), future: [current, ...future] } });
      apply(past[past.length - 1]);
    },
    [store]
  );

  const redo = useCallback(
    (tabId: string, current: string, apply: (content: string) => void) => {
      const { past, future } = historiesRef.current[tabId] ?? EMPTY;
      if (future.length === 0) return;
      lastEditRef.current[tabId] = 0;
      store({ ...historiesRef.current, [tabId]: { past: [...past, current], future: future.slice(1) } });
      apply(future[0]);
    },
    [store]
  );

  const clearHistories = useCallback(
    (closedTabIds: string[]) => {
      closedTabIds.forEach((id) => delete lastEditRef.current[id]);
      store(Object.fromEntries(Object.entries(historiesRef.current).filter(([id]) => !closedTabIds.includes(id))));
    },
    [store]
  );

  const canUndo = (tabId: string) => (histories[tabId]?.past.length ?? 0) > 0;
  const canRedo = (tabId: string) => (histories[tabId]?.future.length ?? 0) > 0;

  return { canUndo, canRedo, recordEdit, undo, redo, clearHistories };
}
