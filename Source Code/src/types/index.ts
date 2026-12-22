export type ThemeMode = 'dark' | 'light' | 'sepia' | 'system';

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

export type CompilerEngine = 'pdflatex' | 'xelatex' | 'lualatex';

export type EditorTheme = 'default' | 'vscode-dark' | 'github-light' | 'dracula' | 'monokai';

export interface DocumentSnapshot {
  id: string;
  timestamp: number;
  name: string;
  content: string;
  lines: number;
  tag?: string;
}

export interface ViewerSettings {
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  fontFamily: 'sans' | 'serif' | 'mono';
  contentWidth: 'narrow' | 'standard' | 'wide' | 'full';
  lineNumbers: boolean;
  wordWrap: boolean;
  editorFontSize?: 'sm' | 'default' | 'lg' | 'xl';
  showWordCount: boolean;
  autoSave: boolean;
  pageMargin: 'normal' | 'narrow' | 'wide';
  pageSize: 'a4' | 'letter';
  spellCheck?: boolean;
  editorTheme?: EditorTheme;
  isDraftMode?: boolean;
  isAutoCompile?: boolean;
  compilerEngine?: CompilerEngine;
  /** LaTeX preview page colour; 'auto' follows the app theme */
  latexPaperTheme?: 'auto' | 'light' | 'dark';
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
  | 'projectSettings'
  | 'versionHistory'
  | 'goToLine'
  | 'shortcuts'
  | 'convert'
  | 'commandPalette'
  | null;

export type ReferenceTemplateStyle =
  | 'auto'
  | 'ieee'
  | 'acm'
  | 'apa7'
  | 'nature'
  | 'elsevier'
  | 'revtex'
  | 'lncs'
  | 'standard-latex'
  | 'markdown-footnote'
  | 'markdown-table';

export type ReferenceItemType =
  | 'article'
  | 'conference'
  | 'book'
  | 'preprint'
  | 'website'
  | 'thesis';

export interface DocumentReference {
  id: string; // e.g. 'b1', 'vaswani2017', '1'
  number?: number; // Visual citation number [1], [2]
  rawText: string;
  title?: string;
  authors?: string;
  year?: string;
  venue?: string;
  style?: ReferenceTemplateStyle;
}

export interface ReferenceMaterialInput {
  key: string;
  type: ReferenceItemType;
  title: string;
  authors: string;
  year: string;
  venue: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doiUrl?: string;
  style: ReferenceTemplateStyle;
}

export interface RecentDocument {
  name: string;
  path: string;
  lastOpened: number;
  size?: number;
}

export interface FolderFileItem {
  name: string;
  path: string;
  size: number;
  mtime: number;
}

export interface ProjectNode {
  name: string;
  path: string;
  relativePath: string;
  isDirectory: boolean;
  size?: number;
  mtime?: number;
  children?: ProjectNode[];
}

export interface OpenDirectoryResult {
  folderPath: string;
  folderName: string;
  files: FolderFileItem[];
  tree?: ProjectNode[];
  error?: string;
}

export interface CustomFormatConfig {
  id: string;
  name: string;
  description: string;
  baseClass: 'article' | 'report' | 'IEEEtran' | 'acmart' | 'llncs' | 'book';
  columns: '1' | '2';
  fontSize: '10pt' | '11pt' | '12pt';
  packages: string[];
  bibStyle: 'IEEEtran' | 'plain' | 'alpha' | 'apa' | 'unsrt';
  content: string;
  createdAt: number;
}

declare global {
  interface Window {
    electronAPI?: import('../../electron/preload').ElectronAPI;
  }
}
