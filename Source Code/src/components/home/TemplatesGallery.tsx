import React, { useState } from 'react';
import { TemplateItem, TEMPLATES } from '../../utils/templates';
import { TemplateCard } from './TemplateCard';

export type TemplateCategory = 'all' | 'academic' | 'technical' | 'creative';

export interface TemplatesGalleryProps {
  onSelectTemplate: (template: TemplateItem) => void;
}

const CATEGORIES: { id: TemplateCategory; label: string }[] = [
  { id: 'all', label: 'All Templates' },
  { id: 'academic', label: 'Academic & Papers' },
  { id: 'technical', label: 'Technical & Engineering' },
  { id: 'creative', label: 'Prose & Notes' },
];

export const TemplatesGallery: React.FC<TemplatesGalleryProps> = ({ onSelectTemplate }) => {
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory>('all');

  const filteredTemplates = TEMPLATES.filter((t) =>
    selectedCategory === 'all' ? true : t.category === selectedCategory
  );

  return (
    <div className="select-none text-xs">
      <div className="flex items-center space-x-1 mb-4 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
              selectedCategory === cat.id
                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold border border-blue-200/60 dark:border-blue-900/40'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredTemplates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            onSelect={onSelectTemplate}
          />
        ))}
      </div>
    </div>
  );
};
