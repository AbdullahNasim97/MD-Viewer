/**
 * mock-workspace.mjs
 * State store and event dispatcher mock for testing Lumina cross-feature workflows.
 */

import { createMockTab, extractMockHeadings } from './test-utils.mjs';

export class MockLuminaStore {
  constructor(initialState = {}) {
    this.state = {
      tabs: [],
      activeTabId: null,
      activeModal: null, // null | 'commandPalette' | 'settings' | 'comment'
      isRightPanelOpen: true,
      rightPanelTab: 'toc', // 'toc' | 'explorer'
      theme: 'dark',
      recentFiles: [],
      documentOutline: [],
      metrics: { words: 0, characters: 0, lines: 0 },
      ...initialState
    };
    this.listeners = [];
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  openTab(title, content, mode = 'markdown') {
    const id = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const tab = createMockTab(id, title, content, false, mode);
    this.state.tabs.push(tab);
    this.state.activeTabId = id;
    this.updateMetricsAndOutline(content);
    this.notify();
    return tab;
  }

  closeTab(tabId) {
    const index = this.state.tabs.findIndex(t => t.id === tabId);
    if (index === -1) return;

    this.state.tabs.splice(index, 1);
    if (this.state.activeTabId === tabId) {
      if (this.state.tabs.length > 0) {
        const nextIndex = Math.min(index, this.state.tabs.length - 1);
        this.state.activeTabId = this.state.tabs[nextIndex].id;
        this.updateMetricsAndOutline(this.state.tabs[nextIndex].content);
      } else {
        this.state.activeTabId = null;
        this.state.documentOutline = [];
        this.state.metrics = { words: 0, characters: 0, lines: 0 };
      }
    }
    this.notify();
  }

  setActiveTab(tabId) {
    const tab = this.state.tabs.find(t => t.id === tabId);
    if (!tab) return;
    this.state.activeTabId = tabId;
    this.updateMetricsAndOutline(tab.content);
    this.notify();
  }

  updateContent(tabId, newContent) {
    const tab = this.state.tabs.find(t => t.id === tabId);
    if (!tab) return;
    tab.content = newContent;
    tab.isDirty = true;
    tab.lastModified = new Date();
    if (this.state.activeTabId === tabId) {
      this.updateMetricsAndOutline(newContent);
    }
    this.notify();
  }

  updateMetricsAndOutline(content) {
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    const characters = content.length;
    const lines = content.split('\n').length;
    this.state.metrics = { words, characters, lines };
    this.state.documentOutline = extractMockHeadings(content);
  }

  setModal(modalName) {
    this.state.activeModal = modalName;
    this.notify();
  }

  closeModal() {
    this.state.activeModal = null;
    this.notify();
  }

  toggleRightPanel() {
    this.state.isRightPanelOpen = !this.state.isRightPanelOpen;
    this.notify();
  }

  setRightPanelTab(tab) {
    this.state.rightPanelTab = tab;
    this.state.isRightPanelOpen = true;
    this.notify();
  }

  setTheme(theme) {
    this.state.theme = theme;
    this.notify();
  }
}
