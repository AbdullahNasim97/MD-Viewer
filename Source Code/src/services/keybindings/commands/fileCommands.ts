import { saveCustomTemplate } from '../../../templates/customTemplates';
import { isLatexDocument } from '../../../utils/formatDetector';
import { CommandDefinition } from '../types';

export const FILE_COMMANDS: CommandDefinition[] = [
  { id: 'workbench.action.files.newUntitledFile', title: 'File: New File', category: 'File', run: (ctx) => ctx.createNewDocument() },
  { id: 'workbench.action.files.openFile', title: 'File: Open File...', category: 'File', run: (ctx) => ctx.openFileDialog() },
  { id: 'workbench.action.files.openFolder', title: 'File: Open Folder...', category: 'File', run: (ctx) => ctx.openWorkspaceFolder() },
  { id: 'workbench.action.files.save', title: 'File: Save', category: 'File', run: (ctx) => ctx.saveCurrentDocument(false) },
  { id: 'workbench.action.files.saveAs', title: 'File: Save As...', category: 'File', run: (ctx) => ctx.saveCurrentDocument(true) },
  { id: 'lumina.export.pdf', title: 'Export: PDF', category: 'File', run: (ctx) => ctx.exportToPdf() },
  { id: 'lumina.export.docx', title: 'Export: Word (.docx)', category: 'File', run: (ctx) => ctx.exportToDocx() },
  { id: 'lumina.export.html', title: 'Export: HTML', category: 'File', run: (ctx) => ctx.exportToHtml() },
  { id: 'lumina.versionHistory', title: 'File: Version History...', category: 'File', run: (ctx) => ctx.setActiveModal('versionHistory') },
  {
    id: 'lumina.saveAsTemplate',
    title: 'File: Save as Template',
    category: 'File',
    run: (ctx) => {
      const { name, content } = ctx.activeDocument;
      const { title } = saveCustomTemplate(name, content, isLatexDocument(ctx.activeDocument));
      ctx.notify(`Saved “${title}” to your templates on the Home screen.`);
    },
  },
  {
    id: 'workbench.action.files.copyPathOfActiveFile',
    title: 'File: Copy Path of Active File',
    category: 'File',
    run: async (ctx) => {
      const { path } = ctx.activeDocument;
      if (path) await navigator.clipboard.writeText(path);
      else ctx.notify('This document has not been saved to a file yet.');
    },
  },
  { id: 'workbench.action.closeActiveEditor', title: 'View: Close Tab', category: 'View', run: (ctx) => ctx.closeTab(ctx.activeTabId) },
  { id: 'workbench.action.closeAllEditors', title: 'View: Close All Tabs', category: 'View', run: (ctx) => ctx.closeAllTabs() },
];
