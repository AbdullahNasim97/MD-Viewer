import { useMemo } from 'react';
import { getEditorMetrics } from '../components/editor/editorMetrics';
import { useCodeCompletion } from '../components/editor/useCodeCompletion';
import { useEditorMeasurements } from '../components/editor/useEditorMeasurements';
import { useViewer } from '../context/ViewerContext';
import { applyTextOperation } from '../services/editing/applyTextOperation';
import { typingAssist } from '../services/editing/typingAssist';
import { isLatexDocument } from '../utils/formatDetector';

export function useTechnicalEditor(onScroll?: () => void) {
  const { activeDocument, updateActiveContent, editorTextareaRef, settings } = useViewer();
  const { content } = activeDocument;
  const isLatex = isLatexDocument(activeDocument);
  const lines = useMemo(() => content.split('\n'), [content]);
  const metrics = getEditorMetrics(settings.editorFontSize);

  const completion = useCodeCompletion({ editorTextareaRef, isLatex, updateActiveContent });
  const measurements = useEditorMeasurements({
    editorTextareaRef,
    docContent: content,
    wordWrap: settings.wordWrap,
    fontSize: metrics.fontSize,
    lineHeight: metrics.lineHeight,
    onScroll,
    onDismissSuggestions: completion.dismissSuggestions,
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (completion.handleSuggestionsKeyDown(e)) return;
    // Shortcuts belong to the command registry; composing text (IME) must not be touched
    if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
    const assist = typingAssist(e.key, e.shiftKey);
    const { value, selectionStart: start, selectionEnd: end } = e.currentTarget;
    if (!assist({ text: value, start, end })) return;
    e.preventDefault();
    applyTextOperation(e.currentTarget, updateActiveContent, assist);
  };

  return { ...completion, ...measurements, metrics, isLatex, content, lines, settings, editorTextareaRef, updateActiveContent, handleKeyDown };
}
