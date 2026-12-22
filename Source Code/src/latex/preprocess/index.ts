import type { DocumentGeometry } from '../types';
import { hideVerbatim, lineBreaks, removeComments } from './comments';
import { applyCounters } from './counters';
import { readGeometry } from './geometry';
import { expandMacros } from './macros';

/** Keeps the draft or the final branch of \ifdraft ... \else ... \fi */
function applyDraftBranches(text: string, isDraft: boolean): string {
  return text.replace(/\\ifdraft\b([\s\S]*?)(?:\\else\b([\s\S]*?))?\\fi\b/g, (_all, draft: string, final = '') =>
    isDraft ? draft + lineBreaks(final) : lineBreaks(draft) + final
  );
}

/** Resolves comments, conditionals, counters and macros. Every line stays on its line number. */
export function preprocess(source: string): { text: string; geometry: DocumentGeometry } {
  const { visible, restore } = hideVerbatim(source);
  const code = removeComments(visible);
  const geometry = readGeometry(code);
  const isDraft = Boolean(geometry.hasWatermark) || /\\documentclass\[[^\]]*draft[^\]]*\]/i.test(code);
  return { text: restore(expandMacros(applyCounters(applyDraftBranches(code, isDraft)))), geometry };
}
