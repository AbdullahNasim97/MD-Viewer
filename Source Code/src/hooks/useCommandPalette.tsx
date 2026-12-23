import { useMemo, useState } from 'react';
import { ChevronRight, Clock, FileText, Hash } from 'lucide-react';
import { useViewer, ViewerContextType } from '../context/ViewerContext';
import { commandRegistry, formatChordForDisplay } from '../services/keybindings';
import { isSamePath } from './documentTabs/tabSession';
import type { PaletteItemData } from '../components/modals/CommandPaletteItem';

const ICON = 'w-3.5 h-3.5 text-muted';
const MAX_RECENT = 8;

function buildItems(viewer: ViewerContextType): PaletteItemData[] {
  const { tabs, activeTabId, recentDocuments, outline } = viewer;
  const bindings = commandRegistry.getKeybindings();

  const openTabs = tabs.map((tab): PaletteItemData => ({
    id: `tab-${tab.id}`,
    title: tab.name,
    detail: tab.path ?? 'Not saved to a file',
    badge: tab.id === activeTabId ? 'Active' : undefined,
    icon: <FileText className={ICON} />,
    run: () => viewer.setActiveTabId(tab.id),
  }));

  const recent = recentDocuments
    .filter((doc) => !tabs.some((t) => isSamePath(t.path, doc.path)))
    .slice(0, MAX_RECENT)
    .map((doc): PaletteItemData => ({
      id: `recent-${doc.path}`,
      title: doc.name,
      detail: doc.path,
      badge: 'Recent',
      icon: <Clock className={ICON} />,
      run: () => viewer.openFilePath(doc.path),
    }));

  const commands = commandRegistry
    .getAllCommands()
    .filter((cmd) => !['workbench.action.quickOpen', 'workbench.action.showCommands'].includes(cmd.id))
    .map((cmd): PaletteItemData => {
      const binding = bindings.find((b) => b.commandId === cmd.id);
      return {
        id: `cmd-${cmd.id}`,
        title: cmd.title,
        badge: binding && formatChordForDisplay(binding.keyChord),
        icon: <ChevronRight className={ICON} />,
        run: () => commandRegistry.dispatch(cmd.id, viewer),
      };
    });

  const headings = outline.map((heading): PaletteItemData => ({
    id: `heading-${heading.id}`,
    title: heading.text,
    detail: `Heading ${heading.level}`,
    icon: <Hash className={ICON} />,
    run: () => viewer.scrollToHeading(heading.id),
  }));

  return [...openTabs, ...recent, ...commands, ...headings];
}

export function useCommandPalette() {
  const viewer = useViewer();
  const { setActiveModal } = viewer;
  const [query, setQueryText] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const items = useMemo(() => buildItems(viewer), [viewer]);
  const filteredItems = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((item) => {
      const text = `${item.title} ${item.detail ?? ''}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }, [items, query]);

  const setQuery = (text: string) => {
    setQueryText(text);
    setSelectedIndex(0);
  };
  const close = () => setActiveModal(null);
  const select = (item?: PaletteItemData) => {
    if (!item) return;
    close();
    // Commands that open another dialog must run after this one has closed
    setTimeout(() => void item.run(), 0);
  };

  return { query, setQuery, selectedIndex, setSelectedIndex, filteredItems, select, close };
}
