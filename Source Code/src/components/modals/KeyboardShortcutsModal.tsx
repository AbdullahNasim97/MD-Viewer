import React, { useState } from 'react';
import { AlertTriangle, Keyboard, Search } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { commandRegistry, formatChordForDisplay } from '../../services/keybindings';
import { ModalDialog } from '../ui/ModalDialog';
import { TextInput } from '../ui/TextInput';

const KEYBINDINGS = commandRegistry.getKeybindings();
const CATEGORIES = [...new Set(KEYBINDINGS.map((k) => k.category))];

const Shortcut: React.FC<{ binding: (typeof KEYBINDINGS)[number] }> = ({ binding }) => {
  const conflicts = commandRegistry.detectConflicts(binding);
  return (
    <li className="flex items-center justify-between py-1.5">
      <span>{binding.title}</span>
      <span className="flex items-center gap-1.5">
        {conflicts.length > 0 && (
          <span title={`Also used by: ${conflicts.map((c) => c.title).join(', ')}`} className="text-amber-600 dark:text-amber-400">
            <AlertTriangle className="w-3.5 h-3.5" />
          </span>
        )}
        <kbd className="px-1.5 py-0.5 rounded font-mono text-2xs bg-neutral-100 dark:bg-hover border border-neutral-300 dark:border-line">
          {formatChordForDisplay(binding.keyChord)}
        </kbd>
      </span>
    </li>
  );
};

export const KeyboardShortcutsModal: React.FC = () => {
  const { setActiveModal } = useViewer();
  const [query, setQuery] = useState('');
  const q = query.toLowerCase().trim();
  const visible = KEYBINDINGS.filter((b) => `${b.title} ${formatChordForDisplay(b.keyChord)}`.toLowerCase().includes(q));

  return (
    <ModalDialog
      isOpen
      size="lg"
      title="Keyboard Shortcuts"
      icon={<Keyboard className="w-4 h-4" />}
      onClose={() => setActiveModal(null)}
    >
      <TextInput
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name or keys, for example Ctrl+K"
        aria-label="Search shortcuts"
        leadingIcon={<Search className="w-3.5 h-3.5" />}
      />
      <div className="mt-4 sm:columns-2 gap-8">
        {CATEGORIES.map((category) => {
          const bindings = visible.filter((b) => b.category === category);
          if (bindings.length === 0) return null;
          return (
            <section key={category} className="mb-5 break-inside-avoid">
              <h4 className="mb-1 font-semibold text-neutral-900 dark:text-white">{category}</h4>
              <ul className="divide-y divide-neutral-100 dark:divide-line">
                {bindings.map((binding) => <Shortcut key={binding.id} binding={binding} />)}
              </ul>
            </section>
          );
        })}
      </div>
      {visible.length === 0 && <p className="py-8 text-center text-muted">No shortcuts match “{query}”.</p>}
      <p className="text-muted">For two-step shortcuts, press the first keys, release them, then press the second.</p>
    </ModalDialog>
  );
};
