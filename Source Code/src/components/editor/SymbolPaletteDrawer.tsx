import React, { useState } from 'react';
import { X, Search, ChevronDown, ChevronRight } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { PALETTE_DATA } from './paletteData';

export const SymbolPaletteDrawer: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const { insertTextAtCursor } = useViewer();
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  const toggleCategory = (cat: string) => {
    setCollapsed((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const filteredCategories = PALETTE_DATA.map((cat) => {
    const items = cat.items.filter(
      (item) =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.code.toLowerCase().includes(search.toLowerCase())
    );
    return { ...cat, items };
  }).filter((cat) => cat.items.length > 0);

  return (
    <div className="absolute right-0 top-0 bottom-0 w-64 bg-white dark:bg-[#151821] border-l border-neutral-200 dark:border-[#222732] shadow-xl z-30 flex flex-col select-none animate-fadeIn">
      <div className="p-3 border-b border-neutral-200 dark:border-[#222732] flex items-center justify-between">
        <h3 className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Symbols Palette</h3>
        <button onClick={onClose} className="p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-2 border-b border-neutral-200 dark:border-[#222732]">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter symbols..."
            className="w-full pl-8 pr-2 py-1 text-xs bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-3">
        {filteredCategories.map((cat) => (
          <div key={cat.category}>
            <button
              onClick={() => toggleCategory(cat.category)}
              className="w-full flex items-center justify-between text-[11px] font-semibold text-neutral-500 py-1 hover:text-neutral-800 dark:hover:text-neutral-300"
            >
              <span>{cat.category}</span>
              {collapsed[cat.category] ? <ChevronRight className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            {!collapsed[cat.category] && (
              <div className="grid grid-cols-4 gap-1 mt-1">
                {cat.items.map((item) => (
                  <button
                    key={item.code}
                    onClick={() => insertTextAtCursor(item.code)}
                    title={`${item.name} (${item.code})`}
                    className="h-8 rounded bg-neutral-50 dark:bg-[#1a1e28] hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-neutral-200 dark:border-neutral-800 text-xs font-mono flex items-center justify-center transition-colors"
                  >
                    {item.display}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
