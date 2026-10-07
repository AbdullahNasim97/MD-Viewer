import React from 'react';
import { TableInspectionResult } from './tableDetector';
import { SpellingInspection } from './spellCheckService';
import { DocumentTab } from '../../types';

export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  shortcut?: string;
  action?: () => void;
  enabled?: boolean;
  visible?: boolean;
  dividerBefore?: boolean;
  submenu?: ContextMenuItem[];
  isRow?: boolean;          // horizontal compact icon row
  items?: ContextMenuItem[];// items inside horizontal row
  tooltip?: string;
  className?: string;
}

export interface ContextMenuPosition {
  x: number;
  y: number;
}

export interface ContextMenuProviderContext {
  activeDocument: DocumentTab | null;
  editorTextarea: HTMLTextAreaElement | null;
  hasSelection: boolean;
  selectedText: string;
  cursorPosition: number;
  isLatex: boolean;
  tableInfo: TableInspectionResult;
  spellingInfo: SpellingInspection;
  closeMenu: () => void;
  insertTextAtCursor: (text: string, wrapSelection?: { prefix: string; suffix: string }) => void;
  updateActiveContent: (content: string) => void;
  setActiveModal: (modal: any) => void;
  dispatchCommand: (commandId: string) => Promise<boolean>;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  saveCurrentDocument: (saveAs?: boolean) => Promise<boolean>;
  setIsSearchOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  viewMode: 'split' | 'source' | 'continuous';
  setViewMode: (mode: 'split' | 'source' | 'continuous') => void;
  zoomLevel: number;
  setZoomLevel: (updater: (prev: number) => number) => void;
  setActiveCommentTarget?: (target: { line?: number; selectedText?: string } | null) => void;
}
