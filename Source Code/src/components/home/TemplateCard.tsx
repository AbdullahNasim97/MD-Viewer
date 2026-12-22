import React from 'react';
import { FileCode, FileText, Trash2 } from 'lucide-react';
import type { Template } from '../../templates';
import { IconButton } from '../ui/IconButton';

interface TemplateCardProps {
  template: Template;
  onSelect: () => void;
  onDelete?: () => void;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({ template, onSelect, onDelete }) => {
  const Icon = template.fileExtension === 'tex' ? FileCode : FileText;
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onSelect}
        className="w-full h-full p-4 flex flex-col text-left rounded-lg border border-neutral-200 dark:border-line bg-white dark:bg-surface hover:border-blue-500 focus-visible:border-blue-500 outline-none transition-colors"
      >
        <span className="flex items-center gap-2 mb-1.5 pr-6">
          <Icon className="w-4 h-4 shrink-0 text-muted" />
          <span className="font-semibold text-neutral-900 dark:text-neutral-100">{template.title}</span>
        </span>
        <span className="flex-1 leading-relaxed text-neutral-600 dark:text-neutral-400">{template.description}</span>
        <span className="mt-3 text-2xs text-muted">{template.fileExtension === 'tex' ? 'LaTeX' : 'Markdown'}</span>
      </button>
      {onDelete && (
        <IconButton size="xs" icon={<Trash2 className="w-3.5 h-3.5" />} onClick={onDelete} tooltip={`Delete ${template.title}`} className="absolute top-3 right-3" />
      )}
    </div>
  );
};
