/** The menu bar. Each entry runs a command, so menus, shortcuts and the palette agree. */
export interface MenuEntry {
  command: string;
  label: string;
  dividerBefore?: boolean;
}

const entry = (command: string, label: string, dividerBefore?: boolean): MenuEntry => ({ command, label, dividerBefore });
const FILES = 'workbench.action.files';
const INSERT = 'editor.action.insert';

export const MENUS: { label: string; entries: MenuEntry[] }[] = [
  {
    label: 'File',
    entries: [
      entry(`${FILES}.newUntitledFile`, 'New document'),
      entry(`${FILES}.openFile`, 'Open file…'),
      entry(`${FILES}.openFolder`, 'Open folder…'),
      entry('lumina.goHome', 'Start page and templates'),
      entry(`${FILES}.save`, 'Save', true),
      entry(`${FILES}.saveAs`, 'Save as…'),
      entry('lumina.saveAsTemplate', 'Save as template'),
      entry('lumina.versionHistory', 'Version history…'),
      entry('lumina.export.pdf', 'Export to PDF', true),
      entry('lumina.export.docx', 'Export to Word (.docx)'),
      entry('lumina.export.html', 'Export to HTML'),
      entry('workbench.action.editor.changeLanguageMode', 'Convert Markdown ↔ LaTeX…', true),
      entry('workbench.action.openSettings', 'Settings…', true),
    ],
  },
  {
    label: 'Edit',
    entries: [
      entry('undo', 'Undo'),
      entry('redo', 'Redo'),
      entry('actions.find', 'Find', true),
      entry('editor.action.startFindReplaceAction', 'Replace'),
      entry('workbench.action.gotoLine', 'Go to line…'),
    ],
  },
  {
    label: 'Insert',
    entries: [
      entry('lumina.insertReference', 'Citation or reference…'),
      entry(`${INSERT}Equation`, 'Equation…'),
      entry(`${INSERT}Table`, 'Table…'),
      entry(`${INSERT}Image`, 'Figure…'),
      entry(`${INSERT}Link`, 'Link…', true),
      entry(`${INSERT}Symbol`, 'Symbol…'),
      entry('lumina.insertCallout', 'Callout…'),
      entry('lumina.insertEmoji', 'Emoji…'),
      entry('lumina.latexPackages', 'LaTeX packages…', true),
    ],
  },
  {
    label: 'View',
    entries: [
      entry('workbench.action.focusSecondEditorGroup', 'Source only'),
      entry('workbench.action.focusFirstEditorGroup', 'Source and preview'),
      entry('workbench.action.focusThirdEditorGroup', 'Preview only'),
      entry('workbench.action.toggleSidebarVisibility', 'Sidebar', true),
      entry('view.toggleWordWrap', 'Wrap long lines'),
      entry('workbench.action.zoomIn', 'Zoom in', true),
      entry('workbench.action.zoomOut', 'Zoom out'),
      entry('workbench.action.zoomReset', 'Actual size'),
      entry('workbench.action.toggleFullScreen', 'Full screen', true),
    ],
  },
  {
    label: 'Help',
    entries: [
      entry('workbench.action.showCommands', 'All commands…'),
      entry('workbench.action.openGlobalKeybindings', 'Keyboard shortcuts'),
    ],
  },
];
