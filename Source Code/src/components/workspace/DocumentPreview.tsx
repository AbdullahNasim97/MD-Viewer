import React from 'react';
import { useViewer } from '../../context/ViewerContext';
import { useReadyAfterPaint } from '../../hooks/useReadyAfterPaint';
import { isLatexDocument } from '../../utils/formatDetector';
import { PageSkeleton } from '../common/Skeletons';
import { LatexRenderer } from '../latex/LatexRenderer';
import { MarkdownRenderer } from '../markdown/MarkdownRenderer';

/** Drawing a document of this many characters takes long enough to notice */
const LARGE_DOCUMENT = 20_000;

/** The rendered document on its page, at the current zoom */
export const DocumentPreview: React.FC<{ content?: string }> = ({ content }) => {
  const { activeDocument, zoomLevel, settings } = useViewer();
  const text = content ?? activeDocument.content;
  const hasPainted = useReadyAfterPaint(activeDocument.id);
  const isLoading = text.length > LARGE_DOCUMENT && !hasPainted;

  return (
    // CSS zoom (unlike a transform) also scales the layout, so nothing is cut off or misaligned
    <div style={{ zoom: zoomLevel / 100 }} className="w-fit mx-auto print:![zoom:1] print:!w-full">
      {isLoading ? (
        <PageSkeleton />
      ) : isLatexDocument(activeDocument) ? (
        <LatexRenderer content={text} draftMode={Boolean(settings.isDraftMode)} />
      ) : (
        <div className="rendered-document-sheet w-[816px] min-h-[1056px] px-[88px] py-[72px] shadow-page bg-white dark:bg-surface">
          <MarkdownRenderer content={text} />
        </div>
      )}
    </div>
  );
};
