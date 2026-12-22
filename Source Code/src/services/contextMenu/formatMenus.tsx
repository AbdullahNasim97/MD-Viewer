import { Highlighter, Pilcrow, RemoveFormatting } from 'lucide-react';
import { highlightMarkers } from '../../hooks/useFormattingActions';
import { HIGHLIGHT_COLORS } from '../../utils/highlightColors';
import { applyTextOperation } from '../editing/applyTextOperation';
import { BlockStyle, ListStyle, makeList, removeFormatting, setBlockStyle } from '../editing/blockOperations';
import type { TextOperation } from '../editing/lineOperations';
import { inlineMarkers, toggleWrap } from '../editing/toggleWrap';
import type { MenuContext, MenuItem } from './types';

const ICON = 'w-3.5 h-3.5';

const BLOCKS: [string, BlockStyle][] = [
  ['Heading 1', 1],
  ['Heading 2', 2],
  ['Heading 3', 3],
  ['Heading 4', 4],
  ['Quote', 'quote'],
];
const LISTS: [string, ListStyle][] = [
  ['Bullet list', 'bullet'],
  ['Numbered list', 'ordered'],
  ['Task list', 'task'],
];

/** Formatting for the selected text; needs the source editor */
export function formatItems({ viewer, editor, isLatex, selectedText }: MenuContext): MenuItem[] {
  if (!editor || !selectedText) return [];
  const edit = (operation: TextOperation) => () => applyTextOperation(editor, viewer.updateActiveContent, operation);
  const wrap = ([prefix, suffix]: [string, string]) => edit(toggleWrap(prefix, suffix));
  const clear: TextOperation = ({ text, start, end }) => {
    const plain = removeFormatting(isLatex)(text.slice(start, end));
    return { text: text.slice(0, start) + plain + text.slice(end), start, end: start + plain.length };
  };

  return [
    { id: 'bold', label: 'Bold', shortcut: 'Ctrl+B', action: wrap(inlineMarkers('bold', isLatex)) },
    { id: 'italic', label: 'Italic', shortcut: 'Ctrl+I', action: wrap(inlineMarkers('italic', isLatex)) },
    {
      id: 'highlight',
      label: 'Highlight',
      icon: <Highlighter className={ICON} />,
      submenu: HIGHLIGHT_COLORS.map((color) => ({
        id: `highlight-${color.latex}`,
        label: color.name,
        icon: <span className="block w-3 h-3 rounded-full border border-neutral-400" style={{ backgroundColor: color.hex }} />,
        action: wrap(highlightMarkers(color, isLatex)),
      })),
    },
    {
      id: 'convert',
      label: 'Turn into',
      icon: <Pilcrow className={ICON} />,
      submenu: [
        ...BLOCKS.map(([label, style]) => ({ id: `block-${style}`, label, action: edit(setBlockStyle(style, isLatex)) })),
        ...LISTS.map(([label, style], i) => ({ id: `list-${style}`, label, dividerBefore: i === 0, action: edit(makeList(style, isLatex)) })),
        { id: 'math', label: 'Inline formula', dividerBefore: true, action: wrap(['$', '$']) },
        { id: 'sub', label: 'Subscript', action: wrap(isLatex ? ['\\textsubscript{', '}'] : ['<sub>', '</sub>']) },
        { id: 'sup', label: 'Superscript', action: wrap(isLatex ? ['\\textsuperscript{', '}'] : ['<sup>', '</sup>']) },
      ],
    },
    { id: 'clear-format', label: 'Remove formatting', icon: <RemoveFormatting className={ICON} />, action: edit(clear) },
  ];
}
