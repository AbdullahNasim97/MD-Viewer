import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useViewer } from '../context/ViewerContext';
import { isLatexDocument } from '../utils/formatDetector';
import { useCompiledContent } from './splitStudio/useCompiledContent';
import { usePageNavigation } from './splitStudio/usePageNavigation';
import { useScrollSync } from './splitStudio/useScrollSync';
import { useSourceNavigation } from './splitStudio/useSourceNavigation';
import { useSplitRatio } from './splitStudio/useSplitRatio';

/** Letter width at 96 dpi, and the preview pane's horizontal padding */
const PAGE_WIDTH = 816;
const PANE_PADDING = 48;

export function useSplitStudio() {
  const { activeDocument, editorTextareaRef, settings, setZoomLevel, recompileRef } = useViewer();
  const previewScrollRef = useRef<HTMLDivElement>(null);
  const isLatex = isLatexDocument(activeDocument);

  const split = useSplitRatio();
  const scroll = useScrollSync(editorTextareaRef, previewScrollRef);
  const navigation = useSourceNavigation(editorTextareaRef, previewScrollRef);
  // Markdown always follows typing: only LaTeX has the Auto switch
  const compiled = useCompiledContent(activeDocument, !isLatex || settings.isAutoCompile !== false);
  const pages = usePageNavigation(previewScrollRef, activeDocument.id, compiled.compiledContent);

  const { recompile } = compiled;
  useEffect(() => {
    recompileRef.current = recompile;
    return () => {
      recompileRef.current = null;
    };
  }, [recompile, recompileRef]);

  const fitWidth = useCallback(() => {
    if (!previewScrollRef.current) return;
    const available = previewScrollRef.current.clientWidth - PANE_PADDING;
    setZoomLevel(Math.min(Math.max(Math.floor((available / PAGE_WIDTH) * 100), 50), 200));
  }, [setZoomLevel]);

  // Start with the whole page in view when the pane is narrower than it
  useLayoutEffect(() => {
    if (previewScrollRef.current && previewScrollRef.current.clientWidth < PAGE_WIDTH + PANE_PADDING) fitWidth();
  }, [fitWidth]);

  return { isLatex, previewScrollRef, fitWidth, ...split, ...scroll, ...navigation, ...compiled, ...pages };
}
