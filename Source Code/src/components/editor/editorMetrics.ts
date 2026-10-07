import type { CSSProperties } from 'react';
import type { ViewerSettings } from '../../types';

/**
 * Exact pixel metrics for the source editor. The textarea, the syntax overlay,
 * the line-number gutter and the measurement mirror must share identical font
 * size and line height, or the visible text drifts away from the caret.
 * (Tailwind's responsive text-* classes also set line-height, which is why
 * these are plain inline styles rather than utility classes.)
 */
const METRICS: Record<NonNullable<ViewerSettings['editorFontSize']>, { fontSize: number; lineHeight: number }> = {
  sm: { fontSize: 12, lineHeight: 20 },
  default: { fontSize: 13, lineHeight: 22 },
  lg: { fontSize: 15, lineHeight: 24 },
  xl: { fontSize: 17, lineHeight: 28 },
};

export function getEditorMetrics(size: ViewerSettings['editorFontSize']) {
  const metrics = METRICS[size ?? 'default'] ?? METRICS.default;
  const style: CSSProperties = { fontSize: `${metrics.fontSize}px`, lineHeight: `${metrics.lineHeight}px` };
  return { ...metrics, style };
}

/** Line height actually applied to the textarea (falls back to the default metric). */
export function getTextareaLineHeight(textarea: HTMLTextAreaElement): number {
  return parseFloat(window.getComputedStyle(textarea).lineHeight) || METRICS.default.lineHeight;
}

/** Selects a 1-based source line and scrolls it into view a few lines from the top. */
export function revealTextareaLine(textarea: HTMLTextAreaElement, lineNumber: number) {
  const lines = textarea.value.split('\n');
  const target = Math.min(Math.max(1, lineNumber), lines.length);
  let offset = 0;
  for (let i = 0; i < target - 1; i++) offset += lines[i].length + 1;

  textarea.focus();
  textarea.setSelectionRange(offset, offset + (lines[target - 1]?.length ?? 0));
  textarea.scrollTop = Math.max(0, (target - 5) * getTextareaLineHeight(textarea));
}
