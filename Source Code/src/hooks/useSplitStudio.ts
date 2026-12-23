import { useEffect, useRef } from 'react';
import { useViewer } from '../context/ViewerContext';
import { isLatexDocument } from '../utils/formatDetector';
import { useAutoFit } from './splitStudio/useAutoFit';
import { useCompiledContent } from './splitStudio/useCompiledContent';
import { usePageNavigation } from './splitStudio/usePageNavigation';
import { useScrollSync } from './splitStudio/useScrollSync';
import { useSourceNavigation } from './splitStudio/useSourceNavigation';
import { useSplitRatio } from './splitStudio/useSplitRatio';

export function useSplitStudio() {
  const { activeDocument, editorTextareaRef, settings, zoomLevel, setZoomLevel, recompileRef } = useViewer();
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

  const fitWidth = useAutoFit(previewScrollRef, zoomLevel, setZoomLevel);

  return { isLatex, previewScrollRef, fitWidth, ...split, ...scroll, ...navigation, ...compiled, ...pages };
}
