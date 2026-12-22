import { useCallback, useEffect, useRef, useState } from 'react';
import { DocumentTab } from '../../types';

const TYPING_PAUSE_MS = 150;

/** The text the preview shows: it follows typing after a short pause, or waits for a recompile */
export function useCompiledContent({ id, content }: DocumentTab, isAutoCompile: boolean) {
  const [compiled, setCompiled] = useState({ id, content });
  const [isRecompiling, setIsRecompiling] = useState(false);
  const recompileTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!isAutoCompile && compiled.id === id) return;
    // Another document is shown at once; only typing waits
    const delay = compiled.id === id ? TYPING_PAUSE_MS : 0;
    const timer = setTimeout(() => setCompiled({ id, content }), delay);
    return () => clearTimeout(timer);
  }, [id, content, isAutoCompile, compiled.id]);

  useEffect(() => () => clearTimeout(recompileTimer.current), []);

  const recompile = useCallback(() => {
    setCompiled({ id, content });
    setIsRecompiling(true);
    clearTimeout(recompileTimer.current);
    recompileTimer.current = setTimeout(() => setIsRecompiling(false), 300);
  }, [id, content]);

  return { compiledContent: compiled.id === id ? compiled.content : content, isRecompiling, recompile };
}
