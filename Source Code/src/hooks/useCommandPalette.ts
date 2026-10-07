import React, { useState, useMemo, useEffect } from 'react';
import { FileText, Terminal, Hash, Clock } from 'lucide-react';
import { useViewer } from '../context/ViewerContext';
import { commandRegistry } from '../services/keybindings';
import { PaletteItemData } from '../components/modals/CommandPaletteItem';

export function useCommandPalette() {
  const viewer = useViewer();
  const { activeModal, setActiveModal, tabs, activeTabId, setActiveTabId, recentDocuments, openDocument, outline, scrollToHeading } = viewer;

  const isOpen = activeModal === 'palette' || activeModal === 'commandPalette';
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleClose = () => setActiveModal(null);

  const allItems: PaletteItemData[] = useMemo(() => {
    if (!isOpen) return [];
    const items: PaletteItemData[] = [];

    tabs.forEach((tab) => {
      items.push({
        id: `tab-${tab.id}`,
        category: 'Tabs',
        title: tab.name,
        subtitle: tab.path || 'Unsaved document',
        badge: tab.id === activeTabId ? 'Active' : undefined,
        icon: React.createElement(FileText, { className: 'w-3.5 h-3.5 text-blue-500' }),
        action: () => { setActiveTabId(tab.id); handleClose(); },
      });
    });

    const commands = commandRegistry.getAllCommands();
    const keybindings = commandRegistry.getKeybindings();
    commands.forEach((cmd) => {
      const binding = keybindings.find((kb) => kb.command === cmd.id);
      items.push({
        id: `cmd-${cmd.id}`,
        category: 'Commands',
        title: cmd.title,
        subtitle: cmd.category || 'General',
        badge: binding?.key,
        icon: React.createElement(Terminal, { className: 'w-3.5 h-3.5 text-purple-500' }),
        action: () => { handleClose(); setTimeout(() => cmd.run(viewer as any), 10); },
      });
    });

    (outline || []).forEach((h) => {
      items.push({
        id: `h-${h.id}`,
        category: 'Headings',
        title: h.text,
        subtitle: `Level ${h.level}`,
        icon: React.createElement(Hash, { className: 'w-3.5 h-3.5 text-emerald-500' }),
        action: () => { scrollToHeading(h.id); handleClose(); },
      });
    });

    (recentDocuments || []).slice(0, 8).forEach((doc) => {
      if (!tabs.some((t) => t.path === doc.path)) {
        items.push({
          id: `recent-${doc.path}`,
          category: 'Recent',
          title: doc.name,
          subtitle: doc.path,
          icon: React.createElement(Clock, { className: 'w-3.5 h-3.5 text-amber-500' }),
          action: () => { openDocument({ name: doc.name, path: doc.path, content: '' }); handleClose(); },
        });
      }
    });

    return items;
  }, [isOpen, tabs, activeTabId, outline, recentDocuments, viewer]);

  const filteredItems = useMemo(() => {
    if (!query.trim()) return allItems.slice(0, 30);
    const q = query.toLowerCase().trim();
    return allItems.filter(
      (item) => item.title.toLowerCase().includes(q) || (item.subtitle && item.subtitle.toLowerCase().includes(q)) || item.category.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  useEffect(() => { setSelectedIndex(0); }, [query]);

  return { isOpen, query, setQuery, selectedIndex, setSelectedIndex, filteredItems, handleClose };
}
