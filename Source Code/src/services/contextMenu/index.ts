import type { ViewMode } from '../../types';
import { clipboardItems, noteItem, spellingItems } from './editMenus';
import { formatItems } from './formatMenus';
import { insertItem, tableItems } from './insertMenus';
import type { MenuContext, MenuItem } from './types';

export { createMenuContext } from './menuContext';
export type { MenuContext, MenuItem } from './types';

const VIEWS: [ViewMode, string, string][] = [
  ['split', 'Split Studio', 'Ctrl+1'],
  ['source', 'Source editor', 'Ctrl+2'],
  ['continuous', 'Reader', 'Ctrl+3'],
];

function documentItems({ viewer, isLatex }: MenuContext): MenuItem[] {
  return [
    { id: 'undo', label: 'Undo', shortcut: 'Ctrl+Z', disabled: !viewer.canUndo, dividerBefore: true, action: viewer.undo },
    { id: 'redo', label: 'Redo', shortcut: 'Ctrl+Y', disabled: !viewer.canRedo, action: viewer.redo },
    { id: 'find', label: 'Find and replace', shortcut: 'Ctrl+H', action: () => viewer.openSearch(true) },
    {
      id: 'view',
      label: 'View',
      submenu: VIEWS.map(([mode, label, shortcut]) => ({
        id: mode, label, shortcut, disabled: viewer.viewMode === mode, action: () => viewer.setViewMode(mode),
      })),
    },
    {
      id: 'convert-document',
      label: isLatex ? 'Convert to Markdown...' : 'Convert to LaTeX...',
      shortcut: 'Ctrl+K M',
      dividerBefore: true,
      action: () => viewer.setActiveModal('convert'),
    },
    { id: 'version-history', label: 'Version history...', action: () => viewer.setActiveModal('versionHistory') },
    { id: 'save', label: 'Save', shortcut: 'Ctrl+S', action: () => viewer.saveCurrentDocument(false) },
  ];
}

export function getMenuItems(ctx: MenuContext): MenuItem[] {
  const formatting = formatItems(ctx);
  const [cut, ...clipboard] = clipboardItems(ctx);
  const leading = [...spellingItems(ctx), ...formatting, ...tableItems(ctx)];
  return [
    ...leading,
    { ...cut, dividerBefore: leading.length > 0 },
    ...clipboard,
    ...(ctx.editor && !ctx.selectedText ? [insertItem(ctx)] : []),
    noteItem(ctx),
    ...documentItems(ctx),
  ];
}
