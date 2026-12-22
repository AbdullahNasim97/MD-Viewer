import { useEffect, useRef, useState } from 'react';
import { useViewer, ViewerContextType } from '../context/ViewerContext';
import { ChordStateMachine, commandRegistry, WhenContext } from '../services/keybindings';
import { isLatexDocument } from '../utils/formatDetector';

function currentContext(viewer: ViewerContextType): WhenContext {
  const editor = viewer.editorTextareaRef.current;
  const isLatex = isLatexDocument(viewer.activeDocument);
  return {
    editorTextFocus: editor !== null && document.activeElement === editor,
    modalVisible: viewer.activeModal !== null || viewer.isSettingsOpen || viewer.activeCommentTarget !== null,
    isLatex,
    isMarkdown: !isLatex,
    inSplitMode: viewer.viewMode === 'split' && !viewer.isHomeOpen,
  };
}

/** Undo and redo in a dialog or search field belong to that field, not to the document */
const isOtherTextField = (viewer: ViewerContextType, target: EventTarget | null) =>
  target !== viewer.editorTextareaRef.current &&
  (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement);

/** Runs commands from the keyboard, including two-step chords such as Ctrl+K M */
export function useGlobalKeybindings() {
  const viewer = useViewer();
  const viewerRef = useRef(viewer);
  viewerRef.current = viewer;
  const [pendingChordText, setPendingChordText] = useState<string | null>(null);

  useEffect(() => {
    const chords = new ChordStateMachine();
    const unsubscribe = chords.onStatusChange(setPendingChordText);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const current = viewerRef.current;
      const { isHandled, isComplete, fullChord } = chords.processEvent(e);
      if (isHandled && !isComplete) {
        e.preventDefault();
        return;
      }
      const context = currentContext(current);
      const binding = fullChord ? commandRegistry.resolveBinding(fullChord, context) : null;
      if (binding) {
        if (['undo', 'redo'].includes(binding.commandId) && isOtherTextField(current, e.target)) return;
        e.preventDefault();
        // Dialogs own the keyboard while they are open
        if (!context.modalVisible) void commandRegistry.dispatch(binding.commandId, current);
      } else if (isHandled) {
        e.preventDefault(); // unknown second key of a chord: don't type it
      } else if (e.key === 'Escape' && current.isHomeOpen && !context.modalVisible && current.tabs.length > 0) {
        current.setIsHomeOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      unsubscribe();
      chords.reset();
    };
  }, []);

  return { pendingChordText };
}
