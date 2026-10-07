import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  ThemeMode,
  ViewMode,
  CommentAnnotation,
  CommentTag,
  OutlineItem,
  DocumentTab,
  ViewerSettings,
  ActiveModalType,
  RecentDocument,
  OpenDirectoryResult,
  RightPanelTab,
} from '../types';
import {
  useViewerSettings,
  useRecentFiles,
  useUndoRedo,
  useComments,
  useDocumentTabs,
  useExportSuite,
  useDocumentOutline,
  useWorkspaceProject,
} from '../hooks';
import { isLatexDocument } from '../utils/formatDetector';

export interface ViewerContextType {
  // Tabs & Active Document
  tabs: DocumentTab[];
  activeTabId: string;
  setActiveTabId: (id: string) => void;
  activeDocument: DocumentTab;
  openDocument: (file: { name: string; content: string; path?: string }) => void;
  closeTab: (id: string) => void;
  closeOtherTabs: (keepTabId: string) => void;
  closeTabsToRight: (targetTabId: string) => void;
  renameTab: (tabId: string, name: string) => void;
  updateActiveContent: (content: string, pushToHistory?: boolean) => void;
  createNewDocument: () => void;
  saveCurrentDocument: (saveAs?: boolean) => Promise<boolean>;
  lastAutoSaveTime: number | null;
  isAutoSaving: boolean;

  // Undo / Redo
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;

  // Insert Text Helper
  insertTextAtCursor: (text: string, wrapSelection?: { prefix: string; suffix: string }) => void;
  editorTextareaRef: React.RefObject<HTMLTextAreaElement>;

  // Outline
  outline: OutlineItem[];
  activeHeadingId: string;
  setActiveHeadingId: (id: string) => void;
  scrollToHeading: (id: string) => void;

  // Comments
  comments: CommentAnnotation[];
  activeFileComments: CommentAnnotation[];
  addComment: (data: { line?: number; selectedText?: string; comment: string; tag: CommentTag }) => void;
  updateComment: (id: string, comment: string, tag: CommentTag) => void;
  toggleResolveComment: (id: string) => void;
  deleteComment: (id: string) => void;
  importComments: (imported: CommentAnnotation[]) => void;
  jumpToComment: (comment: CommentAnnotation) => void;

  // Comment Target Modal State
  activeCommentTarget: { line?: number; selectedText?: string; existingCommentId?: string } | null;
  setActiveCommentTarget: (target: { line?: number; selectedText?: string; existingCommentId?: string } | null) => void;

  // Modals
  activeModal: ActiveModalType;
  setActiveModal: (modal: ActiveModalType) => void;

  // UI Panels & Modes
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  isOutlineOpen: boolean;
  setIsOutlineOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  isCommentsOpen: boolean;
  setIsCommentsOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  // Unified Right Side Panel (Table of Contents & File Explorer)
  rightPanelTab: RightPanelTab;
  setRightPanelTab: (tab: RightPanelTab) => void;
  isRightPanelOpen: boolean;
  setIsRightPanelOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;

  // Zoom
  zoomLevel: number;
  setZoomLevel: (zoom: number | ((prev: number) => number)) => void;

  // Search
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean | ((prev: boolean) => boolean)) => void;

  // Home / Start Page Hub & Recent Documents
  isHomeOpen: boolean;
  setIsHomeOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  recentDocuments: RecentDocument[];
  addRecentDocument: (doc: { name: string; path: string; size?: number }) => void;
  removeFromRecent: (path: string) => void;
  clearRecent: () => void;

  // Settings
  settings: ViewerSettings;
  updateSettings: (settings: Partial<ViewerSettings>) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;

  // Workspace Project & LaTeX Multi-File Folder Explorer
  workspaceProject: OpenDirectoryResult | null;
  setWorkspaceProject: (proj: OpenDirectoryResult | null) => void;
  isProjectExplorerOpen: boolean;
  setIsProjectExplorerOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  openWorkspaceFolder: () => Promise<void>;

  // Export
  exportToPdf: () => Promise<void>;
  exportToHtml: () => Promise<void>;
  exportToDocx: () => Promise<void>;
  downloadProjectZip: () => void;
}

const ViewerContext = createContext<ViewerContextType | null>(null);

export const ViewerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Settings, Theme, and Zoom
  const { settings, updateSettings, theme, setTheme, zoomLevel, setZoomLevel } = useViewerSettings();

  // 2. Recent Files
  const { recentDocuments, addRecentDocument, removeFromRecent, clearRecent } = useRecentFiles();

  // 3. UI Panels & Modal States
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [isHomeOpen, setIsHomeOpen] = useState<boolean>(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState<boolean>(true);
  const [rightPanelTab, setRightPanelTab] = useState<RightPanelTab>('explorer');
  const [isCommentsOpen, setIsCommentsOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);

  const editorTextareaRef = useRef<HTMLTextAreaElement>(null);

  // 4. Undo / Redo Setup
  const [activeTabIdState, setActiveTabIdState] = useState<string>('');
  const { canUndo, canRedo, recordEdit, undo: undoAction, redo: redoAction, clearOtherHistories } =
    useUndoRedo(activeTabIdState);

  // 5. Document Tabs
  const {
    tabs,
    setTabs,
    activeTabId,
    setActiveTabId,
    activeDocument,
    openDocument,
    closeTab,
    closeOtherTabs,
    closeTabsToRight,
    renameTab,
    createNewDocument,
    updateActiveContent,
    saveCurrentDocument,
    lastAutoSaveTime,
    isAutoSaving,
  } = useDocumentTabs({
    onRecordEdit: recordEdit,
    onClearHistories: clearOtherHistories,
    onAddToRecent: addRecentDocument,
    onZeroTabs: () => setIsHomeOpen(true),
    autoSaveEnabled: settings.autoSave,
  });

  // Keep active tab id synced for undo/redo hook
  useEffect(() => {
    setActiveTabIdState(activeTabId);
  }, [activeTabId]);

  const undo = useCallback(() => {
    undoAction(activeDocument.content, (prevContent) => {
      setTabs((prev) =>
        prev.map((t) => (t.id === activeTabId ? { ...t, content: prevContent, isDirty: true } : t))
      );
    });
  }, [undoAction, activeDocument.content, setTabs, activeTabId]);

  const redo = useCallback(() => {
    redoAction(activeDocument.content, (nextContent) => {
      setTabs((prev) =>
        prev.map((t) => (t.id === activeTabId ? { ...t, content: nextContent, isDirty: true } : t))
      );
    });
  }, [redoAction, activeDocument.content, setTabs, activeTabId]);

  // 6. Comments
  const {
    comments,
    activeFileComments,
    addComment,
    updateComment,
    toggleResolveComment,
    deleteComment,
    importComments,
    jumpToComment,
    activeCommentTarget,
    setActiveCommentTarget,
  } = useComments(activeDocument, setIsCommentsOpen);

  // 7. Export Suite
  const { exportToPdf, exportToHtml, exportToDocx } = useExportSuite(activeDocument);

  // 8. Multi-File Project Workspace Hook (IPC, ZIP export, system file open)
  const {
    workspaceProject,
    setWorkspaceProject,
    openWorkspaceFolder,
    downloadProjectZip,
  } = useWorkspaceProject({
    tabs,
    activeDocument,
    openDocument,
    setIsRightPanelOpen,
    setRightPanelTab,
  });

  // 9. Document Outline & Heading Scrolling Hook
  const {
    outline,
    activeHeadingId,
    setActiveHeadingId,
    scrollToHeading,
  } = useDocumentOutline(activeDocument?.content, isLatexDocument(activeDocument));

  // Backward-compatible getters and setters for isOutlineOpen and isProjectExplorerOpen
  const isOutlineOpen = isRightPanelOpen && rightPanelTab === 'outline';
  const setIsOutlineOpen = useCallback((open: boolean | ((prev: boolean) => boolean)) => {
    setIsRightPanelOpen((prev) => {
      const current = prev && rightPanelTab === 'outline';
      const next = typeof open === 'function' ? open(current) : open;
      if (next) {
        setRightPanelTab('outline');
        return true;
      } else {
        if (rightPanelTab === 'outline') return false;
        return prev;
      }
    });
  }, [rightPanelTab]);

  const isProjectExplorerOpen = isRightPanelOpen && rightPanelTab === 'explorer';
  const setIsProjectExplorerOpen = useCallback((open: boolean | ((prev: boolean) => boolean)) => {
    setIsRightPanelOpen((prev) => {
      const current = prev && rightPanelTab === 'explorer';
      const next = typeof open === 'function' ? open(current) : open;
      if (next) {
        setRightPanelTab('explorer');
        return true;
      } else {
        if (rightPanelTab === 'explorer') return false;
        return prev;
      }
    });
  }, [rightPanelTab]);

  // 10. Text Insertion Helper
  const insertTextAtCursor = useCallback(
    (textToInsert: string, wrapSelection?: { prefix: string; suffix: string }) => {
      const textarea = editorTextareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const currentVal = textarea.value;

        let replacement = textToInsert;
        if (wrapSelection) {
          const selected = currentVal.substring(start, end) || 'text';
          replacement = `${wrapSelection.prefix}${selected}${wrapSelection.suffix}`;
        }

        const newContent = currentVal.substring(0, start) + replacement + currentVal.substring(end);
        updateActiveContent(newContent);

        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + replacement.length, start + replacement.length);
        }, 0);
        return;
      }

      const currentContent = activeDocument.content;
      const windowSel = window.getSelection();
      const rawSelection = windowSel ? windowSel.toString().trim() : '';
      const targetSelection = (wrapSelection && textToInsert ? textToInsert : '') || rawSelection;

      if (wrapSelection && targetSelection && currentContent.includes(targetSelection)) {
        const replacement = `${wrapSelection.prefix}${targetSelection}${wrapSelection.suffix}`;
        const newContent = currentContent.replace(targetSelection, replacement);
        updateActiveContent(newContent);
        return;
      }

      if (textToInsert) {
        const separator = currentContent.endsWith('\n\n') ? '' : currentContent.endsWith('\n') ? '\n' : '\n\n';
        updateActiveContent(currentContent + separator + textToInsert);
      }
    },
    [activeDocument.content, updateActiveContent]
  );

  return (
    <ViewerContext.Provider
      value={{
        tabs,
        activeTabId,
        setActiveTabId,
        activeDocument,
        openDocument,
        closeTab,
        closeOtherTabs,
        closeTabsToRight,
        renameTab,
        updateActiveContent,
        createNewDocument,
        saveCurrentDocument,
        lastAutoSaveTime,
        isAutoSaving,
        undo,
        redo,
        canUndo,
        canRedo,
        insertTextAtCursor,
        editorTextareaRef,
        outline,
        activeHeadingId,
        setActiveHeadingId,
        scrollToHeading,
        comments,
        activeFileComments,
        addComment,
        updateComment,
        toggleResolveComment,
        deleteComment,
        importComments,
        jumpToComment,
        activeCommentTarget,
        setActiveCommentTarget,
        activeModal,
        setActiveModal,
        viewMode,
        setViewMode,
        isOutlineOpen,
        setIsOutlineOpen,
        isCommentsOpen,
        setIsCommentsOpen,
        rightPanelTab,
        setRightPanelTab,
        isRightPanelOpen,
        setIsRightPanelOpen,
        theme,
        setTheme,
        zoomLevel,
        setZoomLevel,
        searchQuery,
        setSearchQuery,
        isSearchOpen,
        setIsSearchOpen,
        isHomeOpen,
        setIsHomeOpen,
        recentDocuments,
        addRecentDocument,
        removeFromRecent,
        clearRecent,
        settings,
        updateSettings,
        isSettingsOpen,
        setIsSettingsOpen,
        workspaceProject,
        setWorkspaceProject,
        isProjectExplorerOpen,
        setIsProjectExplorerOpen,
        openWorkspaceFolder,
        exportToPdf,
        exportToHtml,
        exportToDocx,
        downloadProjectZip,
      }}
    >
      {children}
    </ViewerContext.Provider>
  );
};

export const useViewer = () => {
  const context = useContext(ViewerContext);
  if (!context) {
    throw new Error('useViewer must be used within a ViewerProvider');
  }
  return context;
};
