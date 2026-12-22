import { useState } from 'react';
import { useViewer } from '../context/ViewerContext';
import { fillTemplate, Template } from '../templates';

export type HomeTab = 'home' | 'templates' | 'recent';

export function useHomeHub() {
  const viewer = useViewer();
  const [activeTab, setActiveTab] = useState<HomeTab>('home');

  const openTemplate = (template: Template) =>
    viewer.openDocument({ name: `${template.title}.${template.fileExtension}`, content: fillTemplate(template.content) });

  return { ...viewer, activeTab, setActiveTab, openTemplate };
}
