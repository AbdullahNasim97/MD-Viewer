import React, { useState } from 'react';
import { History, Trash2 } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { useSnapshots } from '../../hooks/useSnapshots';
import { Button } from '../ui/Button';
import { IconButton } from '../ui/IconButton';
import { ModalDialog } from '../ui/ModalDialog';
import { TextInput } from '../ui/TextInput';

const formatTime = (time: number) => new Date(time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export const VersionHistoryModal: React.FC = () => {
  const { setActiveModal, activeDocument, updateActiveContent, notify } = useViewer();
  const { snapshots, saveSnapshot, deleteSnapshot } = useSnapshots(activeDocument, notify);
  const [name, setName] = useState('');
  const [selectedId, setSelectedId] = useState<string>();
  const selected = snapshots.find((s) => s.id === selectedId) ?? snapshots[0];
  const close = () => setActiveModal(null);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    saveSnapshot(name);
    setName('');
    setSelectedId(undefined);
  };
  const restore = () => {
    updateActiveContent(selected.content);
    notify(`Restored “${selected.name}”. Press Ctrl+Z to go back.`);
    close();
  };

  return (
    <ModalDialog
      isOpen
      size="xl"
      title="Version history"
      subtitle="Versions you save are kept on this computer, separate from the file"
      icon={<History className="w-4 h-4" />}
      onClose={close}
      footer={<Button variant="primary" disabled={!selected || selected.content === activeDocument.content} onClick={restore}>Restore this version</Button>}
    >
      <form onSubmit={save} className="flex gap-2 mb-4">
        <TextInput autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Name for the current version (optional)" aria-label="Version name" />
        <Button type="submit" size="md" className="shrink-0">Save version</Button>
      </form>
      {selected ? (
        <div className="flex gap-4 h-[50vh]">
          <ul className="w-60 shrink-0 overflow-y-auto space-y-1">
            {snapshots.map((s) => (
              <li key={s.id} className={`flex items-center gap-1 pr-1 rounded ${s.id === selected.id ? 'bg-blue-50 dark:bg-blue-950/60' : 'hover:bg-neutral-100 dark:hover:bg-hover'}`}>
                <button type="button" aria-pressed={s.id === selected.id} onClick={() => setSelectedId(s.id)} className="flex-1 min-w-0 p-2 text-left">
                  <span className="block truncate font-semibold text-neutral-900 dark:text-neutral-100">{s.name}</span>
                  <span className="block text-2xs text-muted">{formatTime(s.timestamp)}</span>
                </button>
                <IconButton size="xs" icon={<Trash2 className="w-3.5 h-3.5" />} onClick={() => deleteSnapshot(s.id)} tooltip={`Delete ${s.name}`} />
              </li>
            ))}
          </ul>
          <pre className="flex-1 min-w-0 overflow-auto p-3 rounded border border-neutral-200 dark:border-line bg-neutral-50 dark:bg-canvas font-mono select-text">{selected.content}</pre>
        </div>
      ) : (
        <p className="py-10 text-center text-muted">No saved versions of this document yet.</p>
      )}
    </ModalDialog>
  );
};
