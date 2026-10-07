// Common Foundation
export { AppLogo } from './common/AppLogo';
export { TitlebarControls } from './common/TitlebarControls';
export { ErrorBoundary } from './common/ErrorBoundary';

// Navigation & Header
export { Navbar, TabBar, HeaderActions } from './navigation';

// Toolbars
export { StudioToolbar } from './toolbars';
export type { StudioToolbarProps } from './toolbars';


// Workspace & Layout
export { WorkspaceLayout } from './workspace';
export { WordStatusBar } from './WordStatusBar';
export { SplitStudio } from './SplitStudio';
export { TechnicalCodeEditor } from './TechnicalCodeEditor';
export { MarkdownRenderer } from './MarkdownRenderer';
export { LatexRenderer } from './LatexRenderer';
export { CommentsPanel } from './CommentsPanel';
export { AddCommentModal } from './AddCommentModal';
export { SearchBar } from './SearchBar';
export { SettingsModal } from './SettingsModal';

// Modals
export {
  ModalHost,
  InsertTableModal,
  InsertImageModal,
  InsertMathModal,
  InsertCalloutModal,
  InsertLinkModal,
  InsertEmojiModal,
  InsertSymbolModal,
  InsertReferenceModal,
  AddReferenceMaterialModal,
  PackageManagerModal,
  ProjectSettingsModal,
  VersionHistoryModal,
  CustomFormatModal,
} from './modals';

// Editor Submodules
export {
  EditorSuggestionsPopup,
  SymbolPaletteDrawer,
  SyntaxOverlay,
  useCodeFolding,
  useEditorShortcuts,
} from './editor';

// LaTeX Presentation Components
export {
  TableOfContentsRenderer,
  ListOfFiguresRenderer,
  ListOfTablesRenderer,
  IndexRenderer,
  FigureRenderer,
  WrapFigureRenderer,
  TableRenderer,
  TheoremRenderer,
  ProofRenderer,
  AlgorithmRenderer,
  AbstractRenderer,
  VerseRenderer,
  QuoteRenderer,
  MinipageRenderer,
  MulticolsRenderer,
  ListRenderer,
  CodeListingRenderer,
  DiagramRenderer,
  PageFootnotes,
  ReferencesSection,
} from './latex';

// Home Hub & Context Menu
export { HomePage } from './home/HomePage';
export { TemplatesGallery } from './home/TemplatesGallery';
export { RecentFilesTable } from './home/RecentFilesTable';
export { FolderBrowser } from './home/FolderBrowser';
export { ContextMenu } from './ContextMenu';
