import { useMemo } from 'react';
import { useViewer } from '../context/ViewerContext';
import { applyTextOperation } from '../services/editing/applyTextOperation';
import { BlockStyle, ListStyle, makeList, setBlockStyle } from '../services/editing/blockOperations';
import { TextOperation } from '../services/editing/lineOperations';
import { InlineFormat, inlineMarkers, toggleWrap } from '../services/editing/toggleWrap';
import { isLatexDocument } from '../utils/formatDetector';
import { HighlightColor } from '../utils/highlightColors';

export const highlightMarkers = (color: HighlightColor, isLatex: boolean): [string, string] =>
  isLatex ? [`\\colorbox{${color.latex}}{`, '}'] : [`<mark style="background-color: ${color.hex}">`, '</mark>'];

/** Formatting for the document that is open, written in its own language */
export function useFormattingActions() {
  const { activeDocument, editorTextareaRef, updateActiveContent, insertTextAtCursor } = useViewer();
  const isLatex = isLatexDocument(activeDocument);

  return useMemo(() => {
    const edit = (operation: TextOperation) =>
      applyTextOperation(editorTextareaRef.current, updateActiveContent, operation);
    const wrap = ([prefix, suffix]: [string, string]) =>
      editorTextareaRef.current ? edit(toggleWrap(prefix, suffix)) : insertTextAtCursor('', { prefix, suffix });

    return {
      isLatex,
      applyInline: (format: InlineFormat) => wrap(inlineMarkers(format, isLatex)),
      applyHighlight: (color: HighlightColor) => wrap(highlightMarkers(color, isLatex)),
      applyBlock: (style: BlockStyle) => edit(setBlockStyle(style, isLatex)),
      applyList: (style: ListStyle) => edit(makeList(style, isLatex)),
    };
  }, [isLatex, editorTextareaRef, updateActiveContent, insertTextAtCursor]);
}
