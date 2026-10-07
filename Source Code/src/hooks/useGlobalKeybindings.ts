import { useState, useEffect, useRef, useMemo } from 'react';
import { useViewer } from '../context/ViewerContext';
import { isLatexDocument } from '../utils/formatDetector';
import {
  ChordStateMachine,
  commandRegistry,
  WhenContext,
  CommandExecutionContext,
} from '../services/keybindings';

export function useGlobalKeybindings(options?: {
  recompileDocument?: () => void;
}) {
  const viewer = useViewer();
  const [pendingChordText, setPendingChordText] = useState<string | null>(null);

  const stateMachineRef = useRef<ChordStateMachine>(new ChordStateMachine());

  // Listen to status changes from the chord state machine
  useEffect(() => {
    const sm = stateMachineRef.current;
    const unsubscribe = sm.onStatusChange((status) => {
      setPendingChordText(status);
    });
    return () => {
      unsubscribe();
      sm.reset();
    };
  }, []);

  // Compute the current active WhenContext
  const getActiveWhenContext = (): WhenContext => {
    const activeEl = document.activeElement;
    const isEditorFocused =
      activeEl !== null && activeEl === viewer.editorTextareaRef.current;
    const isSearchFocused =
      activeEl !== null &&
      (activeEl.classList.contains('search-input') ||
        activeEl.getAttribute('data-context') === 'search');
    const isModalVisible =
      viewer.activeModal !== null ||
      viewer.isSettingsOpen ||
      viewer.isSearchOpen ||
      viewer.activeCommentTarget !== null;

    const isLatex = isLatexDocument(viewer.activeDocument);

    let hasSelection = false;
    if (viewer.editorTextareaRef.current) {
      const ta = viewer.editorTextareaRef.current;
      hasSelection = ta.selectionStart !== ta.selectionEnd;
    }

    return {
      editorTextFocus: isEditorFocused,
      searchInputFocus: isSearchFocused,
      modalVisible: isModalVisible,
      hasSelection,
      isLatex,
      isMarkdown: !isLatex,
      inSplitMode: viewer.viewMode === 'split',
    };
  };

  // Build command execution context
  const executionContext: CommandExecutionContext = useMemo(
    () => ({
      editorTextarea: viewer.editorTextareaRef.current,
      activeDocument: viewer.activeDocument,
      updateActiveContent: viewer.updateActiveContent,
      insertTextAtCursor: viewer.insertTextAtCursor,
      saveCurrentDocument: viewer.saveCurrentDocument,
      openWorkspaceFolder: viewer.openWorkspaceFolder,
      openDocument: viewer.openDocument,
      createNewDocument: viewer.createNewDocument,
      closeTab: viewer.closeTab,
      closeOtherTabs: viewer.closeOtherTabs,
      undo: viewer.undo,
      redo: viewer.redo,
      setActiveModal: viewer.setActiveModal,
      setIsSearchOpen: viewer.setIsSearchOpen,
      setViewMode: viewer.setViewMode,
      setIsRightPanelOpen: viewer.setIsRightPanelOpen,
      setRightPanelTab: viewer.setRightPanelTab,
      setZoomLevel: viewer.setZoomLevel,
      exportToPdf: viewer.exportToPdf,
      recompileDocument: options?.recompileDocument,
    }),
    [viewer, options?.recompileDocument]
  );

  // Global keydown event listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const sm = stateMachineRef.current;

      // Feed event into chord state machine
      const result = sm.processEvent(e);

      // If waiting for second chord key, suppress default action
      if (result.isHandled && !result.isComplete) {
        e.preventDefault();
        return;
      }

      // If full chord is ready, resolve and dispatch command
      if (result.fullChord) {
        const whenCtx = getActiveWhenContext();
        const binding = commandRegistry.resolveBinding(result.fullChord, whenCtx);

        if (binding) {
          e.preventDefault();
          commandRegistry.dispatch(binding.commandId, executionContext);
          return;
        }
      }

      // Fallback for special non-command keys (e.g. Escape handling)
      if (e.key === 'Escape') {
        if (viewer.isHomeOpen) {
          if (viewer.tabs.length === 0) {
            if (window.electronAPI?.closeWindow) {
              window.electronAPI.closeWindow();
            } else {
              window.close();
            }
          } else {
            viewer.setIsHomeOpen(false);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [executionContext, viewer]);

  return {
    pendingChordText,
  };
}
