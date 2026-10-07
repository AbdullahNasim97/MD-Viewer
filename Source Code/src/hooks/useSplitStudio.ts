import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { DocumentTab, ViewerSettings } from '../types';
import { revealTextareaLine } from '../components/editor/editorMetrics';

export interface UseSplitStudioOptions {
  activeDocument: DocumentTab;
  editorTextareaRef: React.RefObject<HTMLTextAreaElement | null>;
  settings: ViewerSettings;
  setZoomLevel: (zoom: number | ((prev: number) => number)) => void;
}

export function useSplitStudio({
  activeDocument,
  editorTextareaRef,
  settings,
  setZoomLevel,
}: UseSplitStudioOptions) {
  // 1. Split Ratio State with localStorage persistence
  const [splitRatio, setSplitRatio] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('luminamd_split_ratio');
      return saved ? Math.min(Math.max(Number(saved), 20), 80) : 50;
    } catch {
      return 50;
    }
  });

  // 2. Synchronized scroll toggle state (defaults to false for independent scrolling like Overleaf)
  const [isSyncScroll, setIsSyncScroll] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('luminamd_sync_scroll');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  const [isDragging, setIsDragging] = useState(false);
  const [isRecompiling, setIsRecompiling] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const previewScrollRef = useRef<HTMLDivElement>(null);
  const isScrollingRef = useRef<'editor' | 'preview' | null>(null);
  const scrollTimeoutRef = useRef<any>(null);

  // 3. Debounced content synchronization (respects auto-compile toggle)
  const [debouncedContent, setDebouncedContent] = useState<string>(activeDocument?.content || '');
  const isAutoCompile = settings.isAutoCompile !== false;
  const isDraftMode = !!settings.isDraftMode;

  useEffect(() => {
    if (settings.isAutoCompile === false) return;
    const timer = setTimeout(() => {
      setDebouncedContent(activeDocument?.content || '');
    }, 150);
    return () => clearTimeout(timer);
  }, [activeDocument?.content, settings.isAutoCompile]);

  // 4. Page Navigation State
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = useMemo(() => {
    const content = debouncedContent || '';
    const breaks = content.match(/\\(newpage|clearpage|pagebreak)/g);
    return breaks ? breaks.length + 1 : 1;
  }, [debouncedContent]);

  const handlePageChange = useCallback((newPage: number) => {
    const p = Math.min(Math.max(newPage, 1), totalPages);
    setCurrentPage(p);
    if (previewScrollRef.current) {
      const dividers = previewScrollRef.current.querySelectorAll('.pagebreak-divider');
      if (dividers.length > 0 && p > 1 && dividers[p - 2]) {
        (dividers[p - 2] as HTMLElement).scrollIntoView({ behavior: 'smooth' });
      } else {
        const targetScroll = (p - 1) * 1056;
        previewScrollRef.current.scrollTo({ top: targetScroll, behavior: 'smooth' });
      }
    }
  }, [totalPages]);

  const fitWidth = useCallback(() => {
    if (previewScrollRef.current) {
      const w = previewScrollRef.current.clientWidth - 48;
      const zoom = Math.round((w / 816) * 100);
      setZoomLevel(Math.min(Math.max(zoom, 40), 200));
    }
  }, [setZoomLevel]);

  // 5. Independent vs Synchronized scrolling logic
  const handleEditorScroll = useCallback((e: React.UIEvent<HTMLTextAreaElement>) => {
    if (!isSyncScroll || isScrollingRef.current === 'preview') return;
    isScrollingRef.current = 'editor';
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      isScrollingRef.current = null;
    }, 120);

    const editor = e.currentTarget;
    const preview = previewScrollRef.current;
    if (!editor || !preview) return;

    const maxEditorScroll = editor.scrollHeight - editor.clientHeight;
    if (maxEditorScroll <= 0) return;
    const pct = editor.scrollTop / maxEditorScroll;

    const maxPreviewScroll = preview.scrollHeight - preview.clientHeight;
    preview.scrollTop = pct * maxPreviewScroll;
  }, [isSyncScroll]);

  const handlePreviewScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    if (!isSyncScroll || isScrollingRef.current === 'editor') return;
    isScrollingRef.current = 'preview';
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      isScrollingRef.current = null;
    }, 120);

    const preview = e.currentTarget;
    const editor = editorTextareaRef.current;
    if (!editor || !preview) return;

    const maxPreviewScroll = preview.scrollHeight - preview.clientHeight;
    if (maxPreviewScroll <= 0) return;
    const pct = preview.scrollTop / maxPreviewScroll;

    const maxEditorScroll = editor.scrollHeight - editor.clientHeight;
    editor.scrollTop = pct * maxEditorScroll;
  }, [isSyncScroll, editorTextareaRef]);

  const toggleSyncScroll = useCallback(() => {
    setIsSyncScroll((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('luminamd_sync_scroll', String(next));
      } catch {}
      return next;
    });
  }, []);

  // 6. Overleaf SyncTeX: Jump from code editor caret to corresponding preview position with pulse
  const jumpToPreviewAtCursor = useCallback(() => {
    const textarea = editorTextareaRef.current;
    const preview = previewScrollRef.current;
    if (!textarea || !preview) return;

    const cursorPos = textarea.selectionStart || 0;
    const textBefore = textarea.value.substring(0, cursorPos);
    const targetLine = textBefore.split('\n').length;
    const totalLines = textarea.value.split('\n').length || 1;

    // Try finding exact element matching data-line
    const targetEl = preview.querySelector(`[data-line="${targetLine}"]`);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetEl.classList.remove('target-highlight');
      void (targetEl as HTMLElement).offsetWidth;
      targetEl.classList.add('target-highlight');
      return;
    }

    const pct = Math.min(1, Math.max(0, (targetLine - 1) / totalLines));
    const maxScroll = preview.scrollHeight - preview.clientHeight;
    preview.scrollTo({ top: pct * maxScroll, behavior: 'smooth' });
  }, [editorTextareaRef]);

  // Overleaf SyncTeX: Jump from preview position back to source code
  const jumpToCodeFromPreview = useCallback(() => {
    const preview = previewScrollRef.current;
    const textarea = editorTextareaRef.current;
    if (!preview || !textarea) return;

    // Prefer the first source-mapped element visible at the top of the preview
    const previewTop = preview.getBoundingClientRect().top;
    const visible = Array.from(preview.querySelectorAll<HTMLElement>('[data-line]')).find(
      (el) => el.getBoundingClientRect().bottom > previewTop
    );
    let targetLine = Number(visible?.dataset.line);
    if (!targetLine) {
      const maxScroll = preview.scrollHeight - preview.clientHeight;
      const pct = maxScroll > 0 ? preview.scrollTop / maxScroll : 0;
      targetLine = Math.round(pct * textarea.value.split('\n').length);
    }
    revealTextareaLine(textarea, targetLine);
  }, [editorTextareaRef]);

  // 7. Overleaf Recompile Trigger
  const handleRecompile = useCallback(() => {
    setIsRecompiling(true);
    setDebouncedContent('');
    setTimeout(() => {
      setDebouncedContent(activeDocument?.content || '');
      setIsRecompiling(false);
    }, 80);
  }, [activeDocument?.content]);

  // 8. Resizer Mouse / Drag Handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const resetSplitRatio = useCallback(() => {
    setSplitRatio(50);
    try {
      localStorage.setItem('luminamd_split_ratio', '50');
    } catch {}
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const clientX = e.clientX;
      const newRatio = ((clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(Math.max(newRatio, 20), 80);
      setSplitRatio(clamped);
      try {
        localStorage.setItem('luminamd_split_ratio', String(Math.round(clamped)));
      } catch {}
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // 9. Global SplitStudio Keyboard Shortcuts (Ctrl+Enter recompile, Ctrl+Shift+R reset ratio)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleRecompile();
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'R' || e.key === 'r')) {
        e.preventDefault();
        resetSplitRatio();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleRecompile, resetSplitRatio]);

  return {
    splitRatio,
    setSplitRatio,
    resetSplitRatio,
    isDragging,
    handleMouseDown,
    isSyncScroll,
    toggleSyncScroll,
    handleEditorScroll,
    handlePreviewScroll,
    jumpToPreviewAtCursor,
    jumpToCodeFromPreview,
    currentPage,
    totalPages,
    handlePageChange,
    fitWidth,
    debouncedContent,
    isRecompiling,
    handleRecompile,
    isAutoCompile,
    isDraftMode,
    containerRef,
    previewScrollRef,
  };
}
