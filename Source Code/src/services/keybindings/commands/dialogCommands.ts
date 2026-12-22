import type { ActiveModalType } from '../../../types';
import { CommandDefinition } from '../types';

const dialog = (id: string, title: string, category: string, modal: ActiveModalType): CommandDefinition => ({
  id,
  title,
  category,
  run: (ctx) => ctx.setActiveModal(modal),
});

export const DIALOG_COMMANDS: CommandDefinition[] = [
  { id: 'actions.find', title: 'Search: Find', category: 'Search', run: (ctx) => ctx.openSearch() },
  { id: 'editor.action.startFindReplaceAction', title: 'Search: Replace', category: 'Search', run: (ctx) => ctx.openSearch(true) },
  dialog('workbench.action.gotoLine', 'Go to Line...', 'Navigation', 'goToLine'),
  dialog('workbench.action.quickOpen', 'Go to File', 'Navigation', 'commandPalette'),
  dialog('workbench.action.showCommands', 'Help: Show All Commands', 'Help', 'commandPalette'),
  dialog('workbench.action.openGlobalKeybindings', 'Preferences: Keyboard Shortcuts', 'Preferences', 'shortcuts'),
  { id: 'workbench.action.openSettings', title: 'Preferences: Open Settings', category: 'Preferences', run: (ctx) => ctx.setIsSettingsOpen(true) },
  dialog('editor.action.insertTable', 'Insert: Table...', 'Insert', 'table'),
  dialog('editor.action.insertImage', 'Insert: Image...', 'Insert', 'image'),
  dialog('editor.action.insertEquation', 'Insert: Math Equation...', 'Insert', 'math'),
  dialog('editor.action.insertSymbol', 'Insert: Symbol...', 'Insert', 'symbol'),
  dialog('editor.action.insertLink', 'Insert: Link...', 'Insert', 'link'),
  dialog('lumina.insertCallout', 'Insert: Callout...', 'Insert', 'callout'),
  dialog('lumina.insertReference', 'Insert: Citation / Reference...', 'Insert', 'reference'),
  dialog('lumina.insertEmoji', 'Insert: Emoji...', 'Insert', 'emoji'),
  dialog('lumina.latexPackages', 'LaTeX: Manage Packages...', 'LaTeX', 'packages'),
  dialog('workbench.action.editor.changeLanguageMode', 'Document: Convert Between Markdown and LaTeX...', 'Document', 'convert'),
];
