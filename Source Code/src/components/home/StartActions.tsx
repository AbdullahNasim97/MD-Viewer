import React from 'react';

interface StartActionsProps {
  onNewDocument: () => void;
  onNewArticle: () => void;
  onOpenFile: () => void;
  onOpenFolder: () => void;
}

export const StartActions: React.FC<StartActionsProps> = ({ onNewDocument, onNewArticle, onOpenFile, onOpenFolder }) => {
  const actions = [
    { label: 'New Markdown document', keys: 'Ctrl+N', run: onNewDocument },
    { label: 'New LaTeX article', keys: '', run: onNewArticle },
    { label: 'Open file…', keys: 'Ctrl+O', run: onOpenFile },
    { label: 'Open folder…', keys: 'Ctrl+Shift+O', run: onOpenFolder },
  ];

  return (
    <section aria-labelledby="start-heading">
      <h2 id="start-heading" className="font-serif text-lg font-bold pb-1.5 mb-1 border-b border-ink">Start</h2>
      {actions.map((action) => (
        <button key={action.label} onClick={action.run} className="w-full flex items-baseline justify-between gap-2 py-1.5 text-left text-xs border-b border-edge hover:text-accent">
          <span className="font-semibold">{action.label}</span>
          <span className="text-2xs text-muted">{action.keys}</span>
        </button>
      ))}
    </section>
  );
};
