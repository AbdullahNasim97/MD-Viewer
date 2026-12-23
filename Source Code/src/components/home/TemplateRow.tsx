import React from 'react';
import { Trash2 } from 'lucide-react';
import type { Template } from '../../templates';
import { IconButton } from '../ui/IconButton';

interface TemplateRowProps {
  template: Template;
  onSelect: () => void;
  onDelete?: () => void;
}

export const TemplateRow: React.FC<TemplateRowProps> = ({ template, onSelect, onDelete }) => (
  <div className="flex items-center gap-2 border-b border-edge hover:bg-accent/5">
    <button type="button" onClick={onSelect} className="flex-1 min-w-0 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_4.5rem] gap-3 py-1.5 text-left">
      <span className="font-semibold">{template.title}</span>
      <span className="text-muted">{template.description}</span>
      <span className="text-muted text-right">{template.fileExtension === 'tex' ? 'LaTeX' : 'Markdown'}</span>
    </button>
    {onDelete && <IconButton size="xs" icon={<Trash2 className="w-3.5 h-3.5" />} onClick={onDelete} tooltip={`Delete ${template.title}`} />}
  </div>
);
