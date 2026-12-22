import type { Template } from './types';

const STORAGE_KEY = 'lumina_custom_templates_v2';

const isTemplate = (value: unknown): value is Template => {
  const t = value as Template | null;
  return typeof t?.id === 'string' && typeof t.title === 'string' && typeof t.content === 'string';
};

export function getCustomTemplates(): Template[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter(isTemplate) : [];
  } catch {
    return [];
  }
}

const store = (templates: Template[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));

/** Saves a document as a template; one saved earlier from the same name is replaced */
export function saveCustomTemplate(fileName: string, content: string, isLatex: boolean): Template {
  const title = fileName.replace(/\.[^.]+$/, '') || 'Untitled';
  const template: Template = {
    id: `custom-${title.toLowerCase()}`,
    title,
    category: 'Custom',
    fileExtension: isLatex ? 'tex' : 'md',
    description: `Saved on ${new Date().toLocaleDateString()}`,
    content,
  };
  store([template, ...getCustomTemplates().filter((t) => t.id !== template.id)]);
  return template;
}

export const deleteCustomTemplate = (id: string) => store(getCustomTemplates().filter((t) => t.id !== id));
