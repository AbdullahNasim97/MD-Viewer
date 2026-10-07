import React, { useState } from 'react';
import { useViewer } from '../../context/ViewerContext';
import { ModalDialog } from '../ui/ModalDialog';
import { Button } from '../ui/Button';
import { MessageSquare } from 'lucide-react';

const CALLOUT_TYPES = [
  { id: 'NOTE', label: 'Note (Blue)' },
  { id: 'TIP', label: 'Tip (Green)' },
  { id: 'IMPORTANT', label: 'Important (Purple)' },
  { id: 'WARNING', label: 'Warning (Amber)' },
  { id: 'CAUTION', label: 'Caution (Red)' },
];

export const InsertCalloutModal: React.FC = () => {
  const { activeModal, setActiveModal, insertTextAtCursor } = useViewer();
  const [type, setType] = useState('NOTE');
  const [text, setText] = useState('');

  if (activeModal !== 'callout') return null;

  const handleInsert = () => {
    const content = text.trim() || 'Add your callout message here.';
    insertTextAtCursor(`> [!${type}]\n> ${content}\n`);
    setActiveModal(null);
  };

  return (
    <ModalDialog
      isOpen={true}
      onClose={() => setActiveModal(null)}
      title="Insert Callout Alert"
      size="sm"
      icon={<MessageSquare className="w-4 h-4 text-blue-500" />}
      footer={
        <>
          <Button variant="ghost" onClick={() => setActiveModal(null)}>Cancel</Button>
          <Button variant="primary" onClick={handleInsert}>Insert Callout</Button>
        </>
      }
    >
      <div className="space-y-3">
        <div>
          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Callout Type</label>
          <div className="grid grid-cols-2 gap-1.5">
            {CALLOUT_TYPES.map((c) => (
              <button
                key={c.id}
                onClick={() => setType(c.id)}
                className={`px-2 py-1.5 rounded text-xs text-left border ${
                  type === c.id ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 text-blue-600 font-semibold' : 'border-neutral-200 dark:border-neutral-800'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Callout Content</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Important message..."
            className="w-full h-18 p-2 text-xs bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded outline-none"
          />
        </div>
      </div>
    </ModalDialog>
  );
};
