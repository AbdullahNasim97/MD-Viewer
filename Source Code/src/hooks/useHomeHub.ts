import { useViewer } from '../context/ViewerContext';
import { fillTemplate, Template } from '../templates';

export function useHomeHub() {
  const viewer = useViewer();

  const openTemplate = (template: Template) =>
    viewer.openDocument({ name: `${template.title}.${template.fileExtension}`, content: fillTemplate(template.content) });

  return { ...viewer, openTemplate };
}
