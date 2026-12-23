import { useCallback, useEffect, useRef, useState } from 'react';
import { readStored, writeStored } from './storage';

const STORAGE_KEY = 'luminamd_split_ratio';
const clampRatio = (ratio: number) => Math.min(Math.max(ratio, 20), 80);

/** Width of the editor pane in percent, changed by dragging the divider */
export function useSplitRatio() {
  const [splitRatio, setSplitRatio] = useState(() => clampRatio(Number(readStored(STORAGE_KEY)) || 45));
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const startDragging = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);
  const resetSplitRatio = useCallback(() => setSplitRatio(45), []);

  useEffect(() => {
    if (!isDragging) return;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) setSplitRatio(clampRatio(((e.clientX - rect.left) / rect.width) * 100));
    };
    const stop = () => setIsDragging(false);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', stop);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', stop);
    };
  }, [isDragging]);

  useEffect(() => {
    if (!isDragging) writeStored(STORAGE_KEY, String(Math.round(splitRatio)));
  }, [isDragging, splitRatio]);

  return { containerRef, splitRatio, isDragging, startDragging, resetSplitRatio };
}
