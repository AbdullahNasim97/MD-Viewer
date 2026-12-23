import React from 'react';
import { useViewer } from '../../context/ViewerContext';
import { isLatexDocument } from '../../utils/formatDetector';
import { LatexRenderer } from '../latex/LatexRenderer';
import { MarkdownRenderer } from '../markdown/MarkdownRenderer';

/** The rendered document on its page, at the current zoom */
export const DocumentPreview: React.FC<{ content?: string }> = ({ content }) => {
  const { activeDocument, zoomLevel, settings } = useViewer();
  const text = content ?? activeDocument.content;

  return (
    // CSS zoom (unlike a transform) also scales the layout, so nothing is cut off or misaligned
    <div style={{ zoom: zoomLevel / 100 }} className="w-fit mx-auto print:![zoom:1] print:!w-full">
      {isLatexDocument(activeDocument) ? (
        <LatexRenderer content={text} draftMode={Boolean(settings.isDraftMode)} />
      ) : (
        <div className="rendered-document-sheet w-[816px] min-h-[1056px] px-[88px] py-[72px] shadow-page bg-white dark:bg-surface">
          <MarkdownRenderer content={text} />
        </div>
      )}
    </div>
  );
};
