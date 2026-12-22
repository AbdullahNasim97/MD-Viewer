import { ClipboardPaste, Copy, MessageSquarePlus, Scissors, SpellCheck, TextSelect } from 'lucide-react';
import { applyTextOperation } from '../editing/applyTextOperation';
import { addToDictionary } from './menuContext';
import type { MenuContext, MenuItem } from './types';

const ICON = 'w-3.5 h-3.5';

/** Clipboard commands act on whatever has focus, so return it to the editor first */
const inEditor = ({ editor }: MenuContext, run: () => unknown) => () => {
  editor?.focus();
  return run();
};

export function clipboardItems(ctx: MenuContext): MenuItem[] {
  const { editor, selectedText, viewer } = ctx;
  const paste = async () => {
    try {
      document.execCommand('insertText', false, await navigator.clipboard.readText());
    } catch {
      viewer.notify('Lumina could not read the clipboard. Press Ctrl+V to paste.');
    }
  };
  const selectAll = () => (editor ? editor.select() : document.execCommand('selectAll'));

  const items: MenuItem[] = [
    { id: 'cut', label: 'Cut', shortcut: 'Ctrl+X', icon: <Scissors className={ICON} />, disabled: !editor || !selectedText, action: inEditor(ctx, () => document.execCommand('cut')) },
    { id: 'copy', label: 'Copy', shortcut: 'Ctrl+C', icon: <Copy className={ICON} />, disabled: !selectedText, action: inEditor(ctx, () => document.execCommand('copy')) },
    { id: 'paste', label: 'Paste', shortcut: 'Ctrl+V', icon: <ClipboardPaste className={ICON} />, disabled: !editor, action: inEditor(ctx, paste) },
  ];
  if (editor) {
    items.push({ id: 'select-all', label: 'Select all', shortcut: 'Ctrl+A', icon: <TextSelect className={ICON} />, action: inEditor(ctx, selectAll) });
  }
  return items;
}

export function noteItem({ viewer, line, selectedText }: MenuContext): MenuItem {
  const text = selectedText.trim() || undefined;
  return {
    id: 'add-note',
    label: text ? 'Add note to selection' : 'Add note',
    icon: <MessageSquarePlus className={ICON} />,
    dividerBefore: true,
    action: () => viewer.setActiveCommentTarget({ line, selectedText: text }),
  };
}

export function spellingItems({ spelling, editor, viewer }: MenuContext): MenuItem[] {
  if (!spelling) return [];
  const { word, start, end, suggestions } = spelling;
  const replaceWith = (replacement: string) => () =>
    applyTextOperation(editor, viewer.updateActiveContent, ({ text }) => {
      const caret = start + replacement.length;
      return { text: text.slice(0, start) + replacement + text.slice(end), start: caret, end: caret };
    });

  return [
    {
      id: 'spelling',
      label: `Spelling: “${word}”`,
      icon: <SpellCheck className={ICON} />,
      submenu: [
        ...suggestions.map((suggestion) => ({ id: `spell-${suggestion}`, label: suggestion, action: replaceWith(suggestion) })),
        { id: 'spell-add', label: 'Add to dictionary', dividerBefore: suggestions.length > 0, action: () => addToDictionary(word) },
      ],
    },
  ];
}
