export * from './folders';
export * from './settings';

export type ViewMode = 'split' | 'source' | 'continuous';

export type RightPanelTab = 'outline' | 'explorer' | 'comments';

export type CommentTag = 'note' | 'todo' | 'question' | 'important' | 'idea' | 'correction';

export interface CommentAnnotation {
  id: string;
  fileKey: string; // Document path, or tab ID for an unsaved document
  line?: number; // Target line number (if block/line comment)
  selectedText?: string; // Target highlighted text (if selection comment)
  comment: string;
  tag: CommentTag;
  createdAt: number;
  updatedAt?: number;
  resolved: boolean;
}

export interface OutlineItem {
  id: string;
  level: number; // 1 to 6
  text: string;
  line?: number;
}

export interface DocumentTab {
  id: string;
  name: string;
  path?: string;
  content: string;
  isDirty?: boolean;
}

export type ActiveModalType =
  | 'table'
  | 'image'
  | 'math'
  | 'callout'
  | 'link'
  | 'emoji'
  | 'symbol'
  | 'reference'
  | 'reference-detail'
  | 'packages'
  | 'versionHistory'
  | 'goToLine'
  | 'shortcuts'
  | 'convert'
  | 'commandPalette'
  | null;

export interface RecentDocument {
  name: string;
  path: string;
  lastOpened: number;
  size?: number;
}

declare global {
  interface Window {
    electronAPI?: import('../../electron/preload').ElectronAPI;
  }
}
