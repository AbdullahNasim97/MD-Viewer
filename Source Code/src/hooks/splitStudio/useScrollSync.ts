import { useCallback, useRef, useState } from 'react';
import { readStored, writeStored } from './storage';

const STORAGE_KEY = 'luminamd_sync_scroll';

function copyScrollPosition(from: HTMLElement, to: HTMLElement) {
  const range = from.scrollHeight - from.clientHeight;
  if (range > 0) to.scrollTop = (from.scrollTop / range) * (to.scrollHeight - to.clientHeight);
}

/** Optionally keeps the editor and the preview at the same relative position */
export function useScrollSync(
  editorRef: React.RefObject<HTMLElement | null>,
  previewRef: React.RefObject<HTMLElement | null>
) {
  const [isSyncScroll, setIsSyncScroll] = useState(() => readStored(STORAGE_KEY) === 'true');
  /** The pane the user is scrolling; the other one's scroll events are only echoes */
  const leaderRef = useRef<'editor' | 'preview' | null>(null);
  const releaseTimer = useRef<ReturnType<typeof setTimeout>>();

  const follow = useCallback(
    (leader: 'editor' | 'preview') => {
      if (!isSyncScroll || (leaderRef.current && leaderRef.current !== leader)) return;
      leaderRef.current = leader;
      clearTimeout(releaseTimer.current);
      releaseTimer.current = setTimeout(() => (leaderRef.current = null), 120);
      const [from, to] = leader === 'editor' ? [editorRef, previewRef] : [previewRef, editorRef];
      if (from.current && to.current) copyScrollPosition(from.current, to.current);
    },
    [isSyncScroll, editorRef, previewRef]
  );

  const toggleSyncScroll = useCallback(() => {
    writeStored(STORAGE_KEY, String(!isSyncScroll));
    setIsSyncScroll(!isSyncScroll);
  }, [isSyncScroll]);

  return {
    isSyncScroll,
    toggleSyncScroll,
    handleEditorScroll: useCallback(() => follow('editor'), [follow]),
    handlePreviewScroll: useCallback(() => follow('preview'), [follow]),
  };
}
