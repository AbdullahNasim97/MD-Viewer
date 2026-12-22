import { useViewer } from '../context/ViewerContext';
import { isLatexDocument } from '../utils/formatDetector';

/** What every "insert" dialog needs: the document's format, and a way to insert and close */
export function useInsertDialog() {
  const { activeDocument, insertTextAtCursor, setActiveModal } = useViewer();
  const close = () => setActiveModal(null);
  const insert = (text: string) => {
    insertTextAtCursor(text);
    close();
  };
  return { activeDocument, isLatex: isLatexDocument(activeDocument), close, insert };
}
