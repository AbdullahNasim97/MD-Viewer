import { CommandDefinition } from '../types';

const nextTab = (step: 1 | -1): CommandDefinition['run'] => ({ tabs, activeTabId, setActiveTabId }) => {
  if (tabs.length < 2) return;
  const index = tabs.findIndex((t) => t.id === activeTabId);
  setActiveTabId(tabs[(index + step + tabs.length) % tabs.length].id);
};

export const VIEW_COMMANDS: CommandDefinition[] = [
  { id: 'lumina.goHome', title: 'View: Start Page', category: 'View', run: (ctx) => ctx.setIsHomeOpen(true) },
  { id: 'workbench.action.focusFirstEditorGroup', title: 'View: Source and Preview', category: 'View', run: (ctx) => ctx.setViewMode('split') },
  { id: 'workbench.action.focusSecondEditorGroup', title: 'View: Source Only', category: 'View', run: (ctx) => ctx.setViewMode('source') },
  { id: 'workbench.action.focusThirdEditorGroup', title: 'View: Preview Only', category: 'View', run: (ctx) => ctx.setViewMode('continuous') },
  { id: 'workbench.action.nextEditor', title: 'View: Next Tab', category: 'View', run: nextTab(1) },
  { id: 'workbench.action.previousEditor', title: 'View: Previous Tab', category: 'View', run: nextTab(-1) },
  { id: 'workbench.action.toggleSidebarVisibility', title: 'View: Toggle Sidebar', category: 'View', run: (ctx) => ctx.setIsRightPanelOpen((open) => !open) },
  { id: 'lumina.showOutline', title: 'View: Show Outline', category: 'View', run: (ctx) => ctx.showInspectorTab('outline') },
  { id: 'lumina.showExplorer', title: 'View: Show Files', category: 'View', run: (ctx) => ctx.showInspectorTab('explorer') },
  { id: 'lumina.showComments', title: 'View: Show Notes', category: 'View', run: (ctx) => ctx.showInspectorTab('comments') },
  { id: 'view.toggleWordWrap', title: 'View: Toggle Word Wrap', category: 'View', run: (ctx) => ctx.updateSettings({ wordWrap: !ctx.settings.wordWrap }) },
  { id: 'workbench.action.toggleFullScreen', title: 'View: Toggle Full Screen', category: 'View', run: () => window.electronAPI?.toggleFullScreen() },
  { id: 'workbench.action.zoomIn', title: 'View: Zoom In', category: 'View', run: (ctx) => ctx.setZoomLevel((z) => Math.min(z + 10, 200)) },
  { id: 'workbench.action.zoomOut', title: 'View: Zoom Out', category: 'View', run: (ctx) => ctx.setZoomLevel((z) => Math.max(z - 10, 50)) },
  { id: 'workbench.action.zoomReset', title: 'View: Reset Zoom', category: 'View', run: (ctx) => ctx.setZoomLevel(100) },
  { id: 'workbench.action.tasks.build', title: 'LaTeX: Update Preview', category: 'View', run: (ctx) => ctx.recompileRef.current?.() },
];
