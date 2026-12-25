import { useMemo } from 'react';
import { useComments, useDocumentOutline, useExportSuite, useViewerSettings, useWorkspaceProject } from '../hooks';
import { isLatexDocument } from '../utils/formatDetector';
import { useBusy } from './useBusy';
import { useDocuments } from './useDocuments';
import { useInsertText } from './useInsertText';
import { useNotice } from './useNotice';
import { usePanels } from './usePanels';

/** Composes every piece of app state into the object returned by useViewer() */
export function useViewerState() {
  const viewerSettings = useViewerSettings();
  const panels = usePanels();
  const notices = useNotice();
  const { notify } = notices;
  const busy = useBusy();
  const { runBusy } = busy;
  const { showInspectorTab } = panels;

  const documents = useDocuments({
    autoSaveEnabled: viewerSettings.settings.autoSave,
    setIsHomeOpen: panels.setIsHomeOpen,
    notify,
    runBusy,
  });
  const { tabs, activeDocument, openDocument, openFilePath, updateActiveContent } = documents;

  const insertion = useInsertText(activeDocument.content, updateActiveContent);
  const comments = useComments(activeDocument, showInspectorTab);
  const exports = useExportSuite({
    activeDocument,
    viewMode: panels.viewMode,
    setViewMode: panels.setViewMode,
    setThemeOverride: viewerSettings.setThemeOverride,
    notify,
    runBusy,
  });
  const workspace = useWorkspaceProject({ tabs, activeDocument, openDocument, openFilePath, showInspectorTab, notify });
  const outline = useDocumentOutline(activeDocument.content, isLatexDocument(activeDocument));

  const state = {
    ...viewerSettings,
    ...panels,
    ...notices,
    ...busy,
    ...documents,
    ...insertion,
    ...comments,
    ...exports,
    ...workspace,
    ...outline,
  };

  // Stable identity while nothing changed, so consumers only re-render when they need to
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => state, Object.values(state));
}
