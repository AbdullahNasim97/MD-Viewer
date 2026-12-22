import { applyTextOperation } from '../../editing/applyTextOperation';
import * as lines from '../../editing/lineOperations';
import { InlineFormat, inlineMarkers, toggleWrap } from '../../editing/toggleWrap';
import { isLatexDocument } from '../../../utils/formatDetector';
import { CommandDefinition, CommandExecutionContext } from '../types';

const edit = (ctx: CommandExecutionContext, operation: lines.TextOperation) =>
  applyTextOperation(ctx.editorTextareaRef.current, ctx.updateActiveContent, operation);

const lineCommand = (id: string, title: string, operation: lines.TextOperation): CommandDefinition => ({
  id,
  title: `Edit: ${title}`,
  category: 'Edit',
  run: (ctx) => edit(ctx, operation),
});

const formatCommand = (id: string, title: string, format: InlineFormat): CommandDefinition => ({
  id,
  title: `Format: Toggle ${title}`,
  category: 'Format',
  run: (ctx) => {
    const [prefix, suffix] = inlineMarkers(format, isLatexDocument(ctx.activeDocument));
    if (ctx.editorTextareaRef.current) edit(ctx, toggleWrap(prefix, suffix));
    else ctx.insertTextAtCursor('', { prefix, suffix });
  },
});

export const EDIT_COMMANDS: CommandDefinition[] = [
  { id: 'undo', title: 'Edit: Undo', category: 'Edit', run: (ctx) => ctx.undo() },
  { id: 'redo', title: 'Edit: Redo', category: 'Edit', run: (ctx) => ctx.redo() },
  lineCommand('editor.action.deleteLines', 'Delete Line', lines.deleteLines),
  lineCommand('editor.action.insertLineAfter', 'Insert Line Below', lines.insertLineBelow),
  lineCommand('editor.action.insertLineBefore', 'Insert Line Above', lines.insertLineAbove),
  lineCommand('editor.action.moveLinesUpAction', 'Move Line Up', lines.moveLines('up')),
  lineCommand('editor.action.moveLinesDownAction', 'Move Line Down', lines.moveLines('down')),
  lineCommand('editor.action.indentLines', 'Indent Line', lines.indentLines),
  lineCommand('editor.action.outdentLines', 'Outdent Line', lines.outdentLines),
  lineCommand('editor.action.trimTrailingWhitespace', 'Trim Trailing Whitespace', lines.trimTrailingWhitespace),
  {
    id: 'editor.action.commentLine',
    title: 'Edit: Toggle Line Comment',
    category: 'Edit',
    run: (ctx) => edit(ctx, lines.toggleLineComment(isLatexDocument(ctx.activeDocument))),
  },
  {
    id: 'expandLineSelection',
    title: 'Selection: Select Current Line',
    category: 'Edit',
    run: ({ editorTextareaRef: { current: textarea } }) => {
      if (!textarea) return;
      const { value, selectionStart, selectionEnd } = textarea;
      const lineEnd = value.indexOf('\n', selectionEnd);
      textarea.focus();
      textarea.setSelectionRange(value.lastIndexOf('\n', selectionStart - 1) + 1, lineEnd === -1 ? value.length : lineEnd + 1);
    },
  },
  formatCommand('editor.action.formatBold', 'Bold', 'bold'),
  formatCommand('editor.action.formatItalic', 'Italic', 'italic'),
  formatCommand('editor.action.formatUnderline', 'Underline', 'underline'),
  formatCommand('editor.action.formatStrikethrough', 'Strikethrough', 'strikethrough'),
  formatCommand('editor.action.formatCode', 'Inline Code', 'code'),
];
