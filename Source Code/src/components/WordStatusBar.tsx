import React from 'react';
import { useViewer } from '../context/ViewerContext';
import { isLatexDocument } from '../utils/formatDetector';

const BUTTON = 'h-full px-1.5 hover:bg-edge/60 hover:text-ink';

export const WordStatusBar: React.FC<{ chordStatusText?: string | null }> = ({ chordStatusText }) => {
  const { activeDocument, zoomLevel, setZoomLevel, isAutoSaving, settings, setActiveModal } = useViewer();

  const text = activeDocument?.content || '';
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const saved = isAutoSaving ? 'Saving…' : !activeDocument.path ? 'Not saved to a file' : activeDocument.isDirty ? 'Unsaved changes' : 'Saved';

  return (
    <footer className="no-print h-6 shrink-0 flex items-center gap-4 pl-3 pr-1 bg-chrome border-t border-edge text-2xs text-muted tabular-nums select-none z-30">
      <span className={saved === 'Saved' ? '' : 'text-ink font-semibold'}>{saved}</span>
      {chordStatusText ? (
        <span className="text-accent font-semibold">{chordStatusText}</span>
      ) : (
        settings.showWordCount && (
          <span>
            {words.toLocaleString()} words, {text.length.toLocaleString()} characters
          </span>
        )
      )}
      <span className="flex-1" />
      <button onClick={() => setActiveModal('convert')} className={BUTTON} title="Convert between Markdown and LaTeX (Ctrl+K M)">
        {isLatexDocument(activeDocument) ? 'LaTeX' : 'Markdown'}
      </button>
      <span className="flex items-center h-full">
        <button onClick={() => setZoomLevel((z) => Math.max(50, z - 10))} title="Zoom out (Ctrl+-)" aria-label="Zoom out" className={BUTTON}>−</button>
        <button onClick={() => setZoomLevel(100)} title="Reset zoom (Ctrl+0)" className={`${BUTTON} w-11`}>{zoomLevel}%</button>
        <button onClick={() => setZoomLevel((z) => Math.min(200, z + 10))} title="Zoom in (Ctrl+=)" aria-label="Zoom in" className={BUTTON}>+</button>
      </span>
    </footer>
  );
};
