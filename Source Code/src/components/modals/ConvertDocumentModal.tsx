import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Check, Copy } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { convertDocument, ConversionStats } from '../../services/conversion';
import { Button } from '../ui/Button';
import { ModalDialog } from '../ui/ModalDialog';
import { ConversionNotes } from './ConversionNotes';

const LABELS: Record<keyof ConversionStats, [one: string, many: string]> = {
  headings: ['heading', 'headings'], tables: ['table', 'tables'], mathBlocks: ['equation', 'equations'], citations: ['citation', 'citations'],
  figures: ['figure', 'figures'], codeBlocks: ['code block', 'code blocks'], footnotes: ['footnote', 'footnotes'], lists: ['list', 'lists'],
};
const summarise = (stats: ConversionStats) =>
  (Object.keys(LABELS) as (keyof ConversionStats)[])
    .filter((kind) => stats[kind] > 0)
    .map((kind) => `${stats[kind]} ${LABELS[kind][stats[kind] === 1 ? 0 : 1]}`)
    .join(', ');

export const ConvertDocumentModal: React.FC = () => {
  const { activeDocument, updateActiveContent, openDocument, setActiveModal, renameTab, notify } = useViewer();
  const { id, name, content } = activeDocument;
  const [isCopied, setIsCopied] = useState(false);
  const { targetContent, targetFormat, warnings, stats } = useMemo(() => convertDocument(content, name), [content, name]);
  const targetName = `${name.replace(/\.[^.]+$/, '')}.${targetFormat === 'latex' ? 'tex' : 'md'}`;
  const summary = summarise(stats);
  const close = () => setActiveModal(null);

  const copy = () =>
    navigator.clipboard.writeText(targetContent).then(
      () => setIsCopied(true),
      () => notify('Lumina could not copy the converted text.')
    );
  const convertHere = () => {
    updateActiveContent(targetContent);
    renameTab(id, targetName);
    close();
  };
  const openCopy = () => {
    openDocument({ name: targetName, content: targetContent });
    close();
  };

  return (
    <ModalDialog
      isOpen
      size="lg"
      title={`Convert to ${targetFormat === 'latex' ? 'LaTeX' : 'Markdown'}`}
      subtitle="The original file is not changed"
      icon={<ArrowRightLeft className="w-4 h-4" />}
      onClose={close}
      footer={
        <>
          <Button variant="ghost" className="mr-auto" icon={isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} onClick={copy}>
            {isCopied ? 'Copied' : 'Copy'}
          </Button>
          <Button onClick={convertHere}>Convert this tab</Button>
          <Button variant="primary" onClick={openCopy}>Open in a new tab</Button>
        </>
      }
    >
      <div className="space-y-4">
        {summary && <p>Converted {summary}.</p>}
        {warnings.length > 0 && <ConversionNotes warnings={warnings} />}
        <pre aria-label="Converted text" className="p-3 max-h-[45vh] overflow-auto rounded border border-neutral-200 dark:border-line bg-neutral-50 dark:bg-canvas font-mono select-text">{targetContent}</pre>
      </div>
    </ModalDialog>
  );
};
