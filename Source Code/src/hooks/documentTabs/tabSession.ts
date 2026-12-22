import { DocumentTab } from '../../types';
import welcomeText from '../../templates/content/welcome.md?raw';

const STORAGE_TABS_KEY = 'luminamd_session_tabs_v1';
const STORAGE_ACTIVE_TAB_KEY = 'luminamd_active_tab_v1';

export const fileNameOf = (path: string) => path.split(/[/\\]/).pop() || 'Document.md';

export const createTabId = () => `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

/** Windows paths are case-insensitive; other platforms compare exactly */
export function isSamePath(a?: string, b?: string): boolean {
  if (!a || !b) return false;
  const isWindowsPath = /^([a-z]:|\\\\)/i.test(a);
  const key = (p: string) => (isWindowsPath ? p.replace(/\//g, '\\').toLowerCase() : p);
  return key(a) === key(b);
}

const welcomeTab = (): DocumentTab => ({
  id: 'welcome-tab',
  name: 'welcome.md',
  content: welcomeText,
  isDirty: false,
});

export function loadTabs(): DocumentTab[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_TABS_KEY) || 'null');
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed
        .filter((t) => t && typeof t === 'object')
        .map((t, idx) => ({
          id: t.id || `tab-${idx}`,
          name: t.name || (t.path ? fileNameOf(t.path) : 'Document.md'),
          path: t.path || undefined,
          content: typeof t.content === 'string' ? t.content : '',
          isDirty: Boolean(t.isDirty),
        }));
    }
  } catch {
    // Unreadable session: start with the welcome document
  }
  return [welcomeTab()];
}

/** The saved active tab, or the first tab when the saved one no longer exists */
export function loadActiveTabId(tabs: DocumentTab[]): string {
  try {
    const saved = localStorage.getItem(STORAGE_ACTIVE_TAB_KEY);
    if (saved && tabs.some((t) => t.id === saved)) return saved;
  } catch {
    // Fall through to the first tab
  }
  return tabs[0]?.id ?? '';
}

export function saveSession(tabs: DocumentTab[], activeTabId: string) {
  try {
    localStorage.setItem(STORAGE_TABS_KEY, JSON.stringify(tabs));
    localStorage.setItem(STORAGE_ACTIVE_TAB_KEY, activeTabId);
  } catch (err) {
    console.warn('Failed to persist session tabs:', err);
  }
}
