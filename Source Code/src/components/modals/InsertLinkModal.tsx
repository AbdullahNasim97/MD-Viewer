import React, { useState } from 'react';
import { useViewer } from '../../context/ViewerContext';
import { ModalDialog } from '../ui/ModalDialog';
import { Button } from '../ui/Button';
import { TextInput } from '../ui/TextInput';
import { Link } from 'lucide-react';

export const InsertLinkModal: React.FC = () => {
  const { activeModal, setActiveModal, insertTextAtCursor } = useViewer();
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');

  if (activeModal !== 'link') return null;

  const handleInsert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    const linkText = text.trim() || url.trim();
    insertTextAtCursor(`[${linkText}](${url.trim()})`);
    setActiveModal(null);
  };

  return (
    <ModalDialog
      isOpen={true}
      onClose={() => setActiveModal(null)}
      title="Insert Hyperlink"
      size="sm"
      icon={<Link className="w-4 h-4 text-blue-500" />}
      footer={
        <>
          <Button variant="ghost" onClick={() => setActiveModal(null)}>Cancel</Button>
          <Button variant="primary" onClick={handleInsert}>Insert Link</Button>
        </>
      }
    >
      <form onSubmit={handleInsert} className="space-y-3">
        <div>
          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">Text to display</label>
          <TextInput value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Documentation" autoFocus />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mb-1">Link URL</label>
          <TextInput value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" />
        </div>
      </form>
    </ModalDialog>
  );
};
