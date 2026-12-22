import { Keybinding } from './types';

type Row = [commandId: string, keyChord: string, title: string, when?: string, mac?: string];

const EDITOR = 'editorTextFocus';

const TABLE: Record<string, Row[]> = {
  Editing: [
    ['undo', 'Mod+Z', 'Undo'],
    ['redo', 'Mod+Y', 'Redo', undefined, 'Meta+Shift+Z'],
    ['editor.action.formatBold', 'Mod+B', 'Bold', EDITOR],
    ['editor.action.formatItalic', 'Mod+I', 'Italic', EDITOR],
    ['editor.action.formatUnderline', 'Mod+U', 'Underline', EDITOR],
    ['editor.action.commentLine', 'Mod+/', 'Toggle Line Comment', EDITOR],
    ['editor.action.indentLines', 'Mod+]', 'Indent Line', EDITOR],
    ['editor.action.outdentLines', 'Mod+[', 'Outdent Line', EDITOR],
    ['editor.action.moveLinesUpAction', 'Alt+Up', 'Move Line Up', EDITOR],
    ['editor.action.moveLinesDownAction', 'Alt+Down', 'Move Line Down', EDITOR],
    ['editor.action.deleteLines', 'Mod+Shift+K', 'Delete Line', EDITOR],
    ['editor.action.insertLineAfter', 'Mod+Enter', 'Insert Line Below', EDITOR],
    ['editor.action.insertLineBefore', 'Mod+Shift+Enter', 'Insert Line Above', EDITOR],
    ['expandLineSelection', 'Mod+L', 'Select Current Line', EDITOR],
    ['editor.action.trimTrailingWhitespace', 'Mod+K Mod+X', 'Trim Trailing Whitespace', EDITOR],
    ['view.toggleWordWrap', 'Alt+Z', 'Toggle Word Wrap'],
  ],
  Navigation: [
    ['workbench.action.quickOpen', 'Mod+P', 'Go to File'],
    ['workbench.action.showCommands', 'Mod+Shift+P', 'Show All Commands'],
    ['workbench.action.showCommands', 'F1', 'Show All Commands (F1)'],
    ['workbench.action.gotoLine', 'Mod+G', 'Go to Line'],
    ['workbench.action.nextEditor', 'Ctrl+Tab', 'Next Tab'],
    ['workbench.action.previousEditor', 'Ctrl+Shift+Tab', 'Previous Tab'],
    ['actions.find', 'Mod+F', 'Find'],
    ['editor.action.startFindReplaceAction', 'Mod+H', 'Replace'],
  ],
  View: [
    ['workbench.action.focusFirstEditorGroup', 'Mod+1', 'Split Studio'],
    ['workbench.action.focusSecondEditorGroup', 'Mod+2', 'Source Editor'],
    ['workbench.action.focusThirdEditorGroup', 'Mod+3', 'Reader'],
    ['workbench.action.toggleSidebarVisibility', 'Mod+B', 'Toggle Inspector', `!${EDITOR}`],
    ['workbench.action.toggleSidebarVisibility', 'Alt+P', 'Toggle Inspector (Alt+P)'],
    ['workbench.action.zoomIn', 'Mod+=', 'Zoom In'],
    ['workbench.action.zoomIn', 'Mod+Shift+=', 'Zoom In (Ctrl++)'],
    ['workbench.action.zoomOut', 'Mod+-', 'Zoom Out'],
    ['workbench.action.zoomReset', 'Mod+0', 'Reset Zoom'],
    ['workbench.action.toggleFullScreen', 'F11', 'Toggle Full Screen'],
    ['workbench.action.tasks.build', 'Mod+Shift+B', 'Recompile Preview', 'isLatex'],
    ['workbench.action.tasks.build', 'Mod+Enter', 'Recompile Preview (Split Studio)', 'isLatex && inSplitMode'],
  ],
  File: [
    ['workbench.action.files.newUntitledFile', 'Mod+N', 'New File'],
    ['workbench.action.files.openFile', 'Mod+O', 'Open File'],
    ['workbench.action.files.openFolder', 'Mod+Shift+O', 'Open Folder'],
    ['workbench.action.files.save', 'Mod+S', 'Save'],
    ['workbench.action.files.saveAs', 'Mod+Shift+S', 'Save As'],
    ['workbench.action.closeActiveEditor', 'Mod+W', 'Close Tab'],
    ['workbench.action.closeAllEditors', 'Mod+K Mod+W', 'Close All Tabs'],
    ['workbench.action.files.copyPathOfActiveFile', 'Mod+K P', 'Copy Path of Active File'],
  ],
  Preferences: [
    ['workbench.action.openSettings', 'Mod+,', 'Open Settings'],
    ['workbench.action.openGlobalKeybindings', 'Mod+K Mod+S', 'Keyboard Shortcuts'],
    ['workbench.action.editor.changeLanguageMode', 'Mod+K M', 'Convert Between Markdown and LaTeX'],
  ],
};

export const DEFAULT_KEYBINDINGS: Keybinding[] = Object.entries(TABLE).flatMap(([category, rows]) =>
  rows.map(([commandId, keyChord, title, when, mac]) => ({
    id: `${commandId}:${keyChord}`, commandId, keyChord, title, when, mac, category,
  }))
);
