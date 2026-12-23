import React, { useState } from 'react';
import { BUILT_IN_TEMPLATES, deleteCustomTemplate, getCustomTemplates, Template } from '../../templates';
import { FilterPills } from '../ui/FilterPills';
import { TemplateRow } from './TemplateRow';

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
    <section aria-labelledby="templates-heading" className="text-xs">
      <div className="flex items-end justify-between flex-wrap gap-2 pb-1.5 border-b border-ink">
        <h2 id="templates-heading" className="font-serif text-lg font-bold">Templates</h2>
        <FilterPills label="Template type" options={FILTERS} value={filter} onChange={setFilter} />
      </div>
      {shown.map((template) => (
        <TemplateRow
          key={template.id}
          template={template}
          onSelect={() => onSelectTemplate(template)}
          onDelete={template.category === 'Custom' ? () => remove(template.id) : undefined}
        />
      ))}
      {shown.length === 0 && (
        <p className="py-3 text-muted">To add one, open a document and choose File, then Save as template.</p>
      )}
    </section>
  );
};
