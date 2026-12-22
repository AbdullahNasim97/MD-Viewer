export type ThemeMode = 'dark' | 'light' | 'sepia' | 'system';

export type EditorTheme = 'default' | 'vscode-dark' | 'github-light' | 'dracula' | 'monokai';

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
  /** LaTeX preview page colour; 'auto' follows the app theme */
  latexPaperTheme?: 'auto' | 'light' | 'dark';
}
