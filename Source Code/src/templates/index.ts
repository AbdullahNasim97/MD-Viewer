export { BUILT_IN_TEMPLATES } from './builtInTemplates';
export { deleteCustomTemplate, getCustomTemplates, saveCustomTemplate } from './customTemplates';
export type { Template } from './types';

/** Text of a new document made from a template */
export const fillTemplate = (content: string) => content.replaceAll('{{YEAR}}', String(new Date().getFullYear()));
