import { useCallback, useEffect, useRef, useState } from 'react';
import { DocumentTab } from '../../types';
import { loadActiveTabId, loadTabs, saveSession } from './tabSession';
import { TabsState } from './tabOperations';

type Update<T> = T | ((prev: T) => T);

/**
 * Tab list and active tab, plus a ref that is updated synchronously so async
 * work (saves, dialogs, several opens in a row) always sees the latest state.
 */
export function useTabsState() {
  const [state, setState] = useState<TabsState>(() => {
    const tabs = loadTabs();
    return { tabs, activeTabId: loadActiveTabId(tabs) };
  });
  const stateRef = useRef(state);

  const update = useCallback((change: (prev: TabsState) => TabsState) => {
    stateRef.current = change(stateRef.current);
    setState(stateRef.current);
  }, []);

  const setTabs = useCallback(
    (next: Update<DocumentTab[]>) =>
      update((prev) => ({ ...prev, tabs: typeof next === 'function' ? next(prev.tabs) : next })),
    [update]
  );

  const setActiveTabId = useCallback((activeTabId: string) => update((prev) => ({ ...prev, activeTabId })), [update]);

  useEffect(() => saveSession(state.tabs, state.activeTabId), [state]);

  return { ...state, stateRef, update, setTabs, setActiveTabId };
}
