import React, { useState } from 'react';
import { BUILT_IN_TEMPLATES, deleteCustomTemplate, getCustomTemplates, Template } from '../../templates';
import { FilterPills } from '../ui/FilterPills';
import { TemplateCard } from './TemplateCard';

const FILTERS = ['All', 'Academic LaTeX', 'Markdown', 'Custom'] as const;

export const TemplatesGallery: React.FC<{ onSelectTemplate: (template: Template) => void }> = ({ onSelectTemplate }) => {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [custom, setCustom] = useState(getCustomTemplates);
  const shown = [...custom, ...BUILT_IN_TEMPLATES].filter((t) => filter === 'All' || t.category === filter);

  const remove = (id: string) => {
    deleteCustomTemplate(id);
    setCustom(getCustomTemplates());
  };

  return (
    <div className="text-xs space-y-4 select-none">
      <FilterPills label="Template type" options={FILTERS} value={filter} onChange={setFilter} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {shown.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            onSelect={() => onSelectTemplate(template)}
            onDelete={template.category === 'Custom' ? () => remove(template.id) : undefined}
          />
        ))}
      </div>
      {shown.length === 0 && (
        <p className="py-10 text-center text-muted">Open a document and run “File: Save as Template” from the command palette to add one here.</p>
      )}
    </div>
  );
};
