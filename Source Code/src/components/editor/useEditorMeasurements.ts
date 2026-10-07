import { useState, useEffect, useCallback, useRef } from 'react';

export interface UseEditorMeasurementsOptions {
  editorTextareaRef: React.RefObject<HTMLTextAreaElement | null>;
  docContent: string;
  wordWrap: boolean;
  fontSize: number;
  lineHeight: number;
  onScroll?: (e: React.UIEvent<HTMLTextAreaElement>) => void;
  onDismissSuggestions?: () => void;
}

export function useEditorMeasurements({
  editorTextareaRef,
  docContent,
  wordWrap,
  fontSize,
  lineHeight,
  onScroll,
  onDismissSuggestions,
}: UseEditorMeasurementsOptions) {
  const [lineHeights, setLineHeights] = useState<number[]>([]);
  const [textareaWidth, setTextareaWidth] = useState<number>(0);

  const lineGutterRef = useRef<HTMLDivElement>(null);
  const mirrorContainerRef = useRef<HTMLDivElement>(null);
  const syntaxOverlayRef = useRef<HTMLDivElement>(null);

  // Track textarea client width for accurate soft-wrap measurement
  useEffect(() => {
    const textarea = editorTextareaRef.current;
    if (!textarea) return;

    const updateWidth = () => {
      setTextareaWidth(textarea.clientWidth);
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(textarea);
    return () => observer.disconnect();
  }, [editorTextareaRef]);

  // Measure physical line heights when word wrap is enabled
  useEffect(() => {
    if (!wordWrap) {
      setLineHeights([]);
      return;
    }

    if (mirrorContainerRef.current && editorTextareaRef.current) {
      const textarea = editorTextareaRef.current;
      const computed = window.getComputedStyle(textarea);
      mirrorContainerRef.current.style.font = computed.font;
      mirrorContainerRef.current.style.letterSpacing = computed.letterSpacing;
      mirrorContainerRef.current.style.width = `${textarea.clientWidth}px`;
      mirrorContainerRef.current.style.paddingLeft = computed.paddingLeft;
      mirrorContainerRef.current.style.paddingRight = computed.paddingRight;

      const children = mirrorContainerRef.current.children;
      const heights: number[] = [];
      for (let i = 0; i < children.length; i++) {
        const h = (children[i] as HTMLElement).offsetHeight || lineHeight;
        heights.push(h);
      }
      setLineHeights(heights);
    }
  }, [docContent, wordWrap, textareaWidth, fontSize, lineHeight, editorTextareaRef]);

  // Synchronize Line Numbers gutter and syntax overlay scrolling with textarea
  const handleScroll = useCallback((e: React.UIEvent<HTMLTextAreaElement>) => {
    if (lineGutterRef.current) {
      lineGutterRef.current.scrollTop = e.currentTarget.scrollTop;
    }
    if (syntaxOverlayRef.current) {
      syntaxOverlayRef.current.scrollTop = e.currentTarget.scrollTop;
      syntaxOverlayRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
    if (onDismissSuggestions) {
      onDismissSuggestions();
    }
    if (onScroll) {
      onScroll(e);
    }
  }, [onScroll, onDismissSuggestions]);

  return {
    lineHeights,
    textareaWidth,
    lineGutterRef,
    mirrorContainerRef,
    syntaxOverlayRef,
    handleScroll,
  };
}
