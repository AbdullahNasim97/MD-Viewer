import React, { useState } from 'react';
import { useViewer } from '../../context/ViewerContext';
import { revealTextareaLine } from '../editor/editorMetrics';
import { ModalDialog } from '../ui/ModalDialog';

export const GoToLineModal: React.FC = () => {
  const { activeDocument, editorTextareaRef, setActiveModal, viewMode, setViewMode } = useViewer();
  const lineCount = activeDocument.content.split('\n').length;
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const line = Number(value);
    if (!line) return;
    if (viewMode === 'continuous') setViewMode('split');
    setActiveModal(null);
    // The editor may only appear after the view change
    setTimeout(() => editorTextareaRef.current && revealTextareaLine(editorTextareaRef.current, line), 50);
  };

  return (
    <ModalDialog isOpen onClose={() => setActiveModal(null)} title="Go to Line" size="sm">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          autoFocus
          type="number"
          min={1}
          max={lineCount}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={`1 – ${lineCount}`}
          aria-label="Line number"
          className="flex-1 px-3 py-1.5 rounded border border-neutral-300 dark:border-line bg-white dark:bg-raised outline-none focus:border-blue-500"
        />
        <button type="submit" disabled={!value} className="px-3 py-1.5 rounded font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
          Go
        </button>
      </form>
    </ModalDialog>
  );
};
