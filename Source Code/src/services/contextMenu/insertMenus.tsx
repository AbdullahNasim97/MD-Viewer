import { Plus, Table } from 'lucide-react';
import type { ActiveModalType } from '../../types';
import type { MenuContext, MenuItem } from './types';

const ICON = 'w-3.5 h-3.5';

export function insertItem({ viewer, isLatex }: MenuContext): MenuItem {
  const dialog = (id: ActiveModalType, label: string): MenuItem => ({ id: `insert-${id}`, label, action: () => viewer.setActiveModal(id) });
  const snippet = (id: string, label: string, latex: string, markdown: string): MenuItem => ({
    id,
    label,
    action: () => viewer.insertTextAtCursor(isLatex ? latex : markdown),
  });

  return {
    id: 'insert',
    label: 'Insert',
    icon: <Plus className={ICON} />,
    submenu: [
      dialog('table', 'Table...'),
      dialog('image', 'Image...'),
      dialog('link', 'Link...'),
      dialog('math', 'Formula...'),
      dialog('symbol', 'Symbol...'),
      dialog('reference', 'Citation...'),
      ...(isLatex ? [] : [dialog('callout', 'Callout...')]),
      { ...snippet('footnote', 'Footnote', '\\footnote{Note text}', '[^1]\n\n[^1]: Note text\n'), dividerBefore: true },
      snippet('cross-reference', 'Cross-reference', '\\ref{label}', '[link text](#heading)'),
      isLatex
        ? snippet('page-break', 'Page break', '\n\\newpage\n', '')
        : snippet('rule', 'Horizontal rule', '', '\n\n---\n\n'),
    ],
  };
}

export function tableItems({ viewer, table }: MenuContext): MenuItem[] {
  if (!table) return [];
  const edit = (id: string, label: string, run: () => string | null, dividerBefore = false): MenuItem => ({
    id: `table-${id}`,
    label,
    dividerBefore,
    disabled: run() === null,
    action: () => {
      const next = run();
      if (next !== null) viewer.updateActiveContent(next);
    },
  });

  return [
    {
      id: 'table',
      label: 'Table',
      icon: <Table className={ICON} />,
      submenu: [
        edit('row-before', 'Insert row above', () => table.insertRow('before')),
        edit('row-after', 'Insert row below', () => table.insertRow('after')),
        edit('column-before', 'Insert column left', () => table.insertColumn('before')),
        edit('column-after', 'Insert column right', () => table.insertColumn('after')),
        edit('align-left', 'Align column left', () => table.align('left'), true),
        edit('align-center', 'Align column center', () => table.align('center')),
        edit('align-right', 'Align column right', () => table.align('right')),
        edit('delete-row', 'Delete row', table.deleteRow, true),
        edit('delete-column', 'Delete column', table.deleteColumn),
        edit('delete-table', 'Delete table', table.deleteTable),
      ],
    },
  ];
}
