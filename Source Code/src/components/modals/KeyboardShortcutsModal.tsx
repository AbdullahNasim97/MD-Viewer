import React, { useState, useMemo } from 'react';
import {
  Search,
  X,
  Keyboard,
  RotateCcw,
  AlertTriangle,
  Command,
} from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import {
  commandRegistry,
  formatChordForDisplay,
  Keybinding,
} from '../../services/keybindings';

export const KeyboardShortcutsModal: React.FC = () => {
  const { setActiveModal } = useViewer();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [keybindings, setKeybindings] = useState<Keybinding[]>(() =>
    commandRegistry.getKeybindings()
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    keybindings.forEach((k) => {
      if (k.category) set.add(k.category);
    });
    return ['All', ...Array.from(set).sort()];
  }, [keybindings]);

  // Filtered bindings
  const filtered = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return keybindings.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.commandId.toLowerCase().includes(query) ||
        item.keyChord.toLowerCase().includes(query) ||
        (item.when && item.when.toLowerCase().includes(query))
      );
    });
  }, [keybindings, searchQuery, selectedCategory]);

  const handleResetDefaults = () => {
    commandRegistry.resetToDefaults();
    setKeybindings(commandRegistry.getKeybindings());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      onClick={() => setActiveModal(null)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#161922] border border-gray-200 dark:border-[#262c3a] rounded-none shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden text-gray-900 dark:text-gray-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-[#262c3a] bg-gray-50/50 dark:bg-[#12141c]">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
              <Keyboard className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Keyboard Shortcuts</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Official VS Code Keybindings & Command Registry ({keybindings.length} commands)
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-[#202532] text-gray-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar & Search */}
        <div className="px-5 py-3 border-b border-gray-200 dark:border-[#262c3a] flex items-center justify-between gap-3 bg-white dark:bg-[#161922]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400 pointer-events-none" />
            <input
              type="text"
              autoFocus
              placeholder="Search by command, shortcut (e.g. Ctrl+K), or 'when' clause..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-gray-50 dark:bg-[#101218] border border-gray-300 dark:border-[#2b3242] rounded focus:outline-hidden focus:border-blue-500 dark:focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs bg-gray-50 dark:bg-[#101218] border border-gray-300 dark:border-[#2b3242] rounded px-2.5 py-1.5 outline-hidden"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <button
              onClick={handleResetDefaults}
              title="Reset all custom shortcuts to defaults"
              className="flex items-center space-x-1.5 text-xs px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-[#202532] dark:hover:bg-[#2a3040] rounded transition-colors text-gray-700 dark:text-gray-300 font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>

        {/* Shortcuts Table */}
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 bg-gray-50 dark:bg-[#12141c] border-b border-gray-200 dark:border-[#262c3a] text-gray-500 dark:text-gray-400 font-medium">
              <tr>
                <th className="py-2 px-5 font-semibold">Command</th>
                <th className="py-2 px-4 font-semibold">Keybinding</th>
                <th className="py-2 px-4 font-semibold">When Expression</th>
                <th className="py-2 px-4 font-semibold">Command ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-[#202532]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-400">
                    No matching shortcuts found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const conflicts = commandRegistry.detectConflicts(
                    item.keyChord,
                    item.when,
                    item.id
                  );
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-gray-50/80 dark:hover:bg-[#1a1e28] transition-colors"
                    >
                      <td className="py-2.5 px-5">
                        <div className="font-medium text-gray-900 dark:text-gray-100">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {item.category}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <div className="flex items-center space-x-1.5">
                          <kbd className="px-2 py-1 font-mono text-[11px] bg-gray-100 dark:bg-[#202532] border border-gray-300 dark:border-[#2e3648] rounded text-gray-800 dark:text-gray-200 shadow-2xs font-semibold">
                            {formatChordForDisplay(item.keyChord)}
                          </kbd>
                          {conflicts.length > 0 && (
                            <span
                              title={`Conflicts with: ${conflicts
                                .map((c) => c.title)
                                .join(', ')}`}
                              className="text-amber-500"
                            >
                              <AlertTriangle className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 font-mono text-[10px] text-gray-500 dark:text-gray-400">
                        {item.when ? (
                          <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-[#1a1e28] border border-gray-200 dark:border-[#2a3040]">
                            {item.when}
                          </span>
                        ) : (
                          <span className="text-gray-400 dark:text-gray-600">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-[10px] text-gray-400 truncate max-w-[200px]">
                        {item.commandId}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 border-t border-gray-200 dark:border-[#262c3a] bg-gray-50/50 dark:bg-[#12141c] flex items-center justify-between text-[11px] text-gray-500">
          <div className="flex items-center space-x-2">
            <Command className="w-3 h-3 text-blue-500" />
            <span>Multi-chord sequences supported (e.g. press Ctrl+K, then Ctrl+S)</span>
          </div>
          <div>Showing {filtered.length} of {keybindings.length} bindings</div>
        </div>
      </div>
    </div>
  );
};
