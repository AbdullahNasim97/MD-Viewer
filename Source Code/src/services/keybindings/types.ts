export interface WhenContext {
  editorTextFocus: boolean;
  searchInputFocus: boolean;
  modalVisible: boolean;
  hasSelection: boolean;
  isLatex: boolean;
  isMarkdown: boolean;
  inSplitMode: boolean;
}

export interface Keybinding {
  id: string;
  commandId: string;
  keyChord: string;
  when?: string;
  title: string;
  category: string;
  mac?: string;
  linux?: string;
  isCustom?: boolean;
}

export interface CommandExecutionContext {
  editorTextarea: HTMLTextAreaElement | null;
  activeDocument: {
    id: string;
    name: string;
    content: string;
    path?: string;
    isDirty?: boolean;
  };
  updateActiveContent: (content: string) => void;
  insertTextAtCursor: (text: string, wrapSelection?: { prefix: string; suffix: string }) => void;
  saveCurrentDocument: (saveAs?: boolean) => Promise<boolean>;
  openWorkspaceFolder: () => Promise<void>;
  openDocument: (file: { name: string; content: string; path?: string }) => void;
  createNewDocument: () => void;
  closeTab: (id: string) => void;
  closeOtherTabs: (id: string) => void;
  undo: () => void;
  redo: () => void;
  setActiveModal: (modal: any) => void;
  setIsSearchOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  setViewMode: (mode: any) => void;
  setIsRightPanelOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  setRightPanelTab: (tab: any) => void;
  setZoomLevel: (zoom: number | ((prev: number) => number)) => void;
  exportToPdf: () => Promise<void>;
  recompileDocument?: () => void;
}

export interface CommandDefinition {
  id: string;
  title: string;
  category: string;
  description?: string;
  run: (ctx: CommandExecutionContext) => void | Promise<void>;
}
