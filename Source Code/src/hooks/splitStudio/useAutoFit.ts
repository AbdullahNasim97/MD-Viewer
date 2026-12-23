import { RefObject, useCallback, useEffect, useLayoutEffect, useRef } from 'react';

/** Letter width at 96 dpi, and the preview pane's horizontal padding */
const PAGE_WIDTH = 816;
const PANE_PADDING = 48;

/**
 * Fits the page to the preview pane. While the zoom is one that fitting chose,
 * it follows the pane as it changes; a zoom the reader chose is left alone.
 */
export function useAutoFit(paneRef: RefObject<HTMLDivElement>, zoom: number, setZoom: (zoom: number) => void) {
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const fittedRef = useRef<number | null>(null);

  const fit = useCallback(
    (limit: number) => {
      if (!paneRef.current) return;
      const available = paneRef.current.clientWidth - PANE_PADDING;
      const next = Math.min(Math.max(Math.floor((available / PAGE_WIDTH) * 100), 50), limit);
      fittedRef.current = next;
      zoomRef.current = next;
      setZoom(next);
    },
    [paneRef, setZoom]
  );

  // Start with the whole page in view when the pane is narrower than it
  useLayoutEffect(() => {
    if (paneRef.current && paneRef.current.clientWidth < PAGE_WIDTH + PANE_PADDING) fit(100);
  }, [fit, paneRef]);

  useEffect(() => {
    const pane = paneRef.current;
    if (!pane) return;
    let width = pane.clientWidth;
    const observer = new ResizeObserver(() => {
      const narrower = pane.clientWidth < width;
      width = pane.clientWidth;
      if (zoomRef.current === fittedRef.current || (narrower && pane.scrollWidth > pane.clientWidth)) fit(100);
    });
    observer.observe(pane);
    return () => {
      observer.disconnect();
      // Other views have the room for the page at full size
      if (zoomRef.current === fittedRef.current) setZoom(100);
    };
  }, [fit, paneRef, setZoom]);

  return useCallback(() => fit(200), [fit]);
}
