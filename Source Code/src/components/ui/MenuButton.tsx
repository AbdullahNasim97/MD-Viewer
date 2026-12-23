import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';

export interface MenuButtonItem {
  id: string;
  label: string;
  shortcut?: string;
  isActive?: boolean;
  dividerBefore?: boolean;
  onSelect: () => void;
}

interface MenuButtonProps {
  label: string;
  items: MenuButtonItem[];
}

/** A titled menu, as in the menu bar of a desktop application */
export const MenuButton: React.FC<MenuButtonProps> = ({ label, items }) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (e: MouseEvent) => !rootRef.current?.contains(e.target as Node) && setIsOpen(false);
    const closeOnEscape = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('mousedown', closeOutside);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('mousedown', closeOutside);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  /** Arrow keys move through the open menu */
  const moveFocus = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    if (!isOpen) return setIsOpen(true);
    const items = [...(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const next = e.key === 'ArrowDown' ? at + 1 : Math.max(at, 0) - 1;
    items[(next + items.length) % items.length]?.focus();
  };

  return (
    <div ref={rootRef} onKeyDown={moveFocus} className="relative no-drag">
      <button
        // The editor keeps its selection while a menu is used
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className={`h-6 px-2.5 rounded-xs text-xs text-ink hover:bg-edge/60 transition-colors ${isOpen ? 'bg-edge/60' : ''}`}
      >
        {label}
      </button>
      {isOpen && (
        <div role="menu" className="absolute left-0 top-full mt-0.5 min-w-60 py-1 z-50 text-xs rounded shadow-xl bg-panel border border-edge animate-fadeIn">
          {items.map((item) => (
            <React.Fragment key={item.id}>
              {item.dividerBefore && <div className="my-1 border-t border-edge" />}
              <button
                role="menuitem"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setIsOpen(false);
                  item.onSelect();
                }}
                className="w-full flex items-center gap-2 pl-2 pr-3 py-1 text-left text-ink hover:bg-accent/10 focus:bg-accent/10 outline-none"
              >
                <span className="w-3.5 shrink-0">{item.isActive && <Check className="w-3.5 h-3.5 text-accent" />}</span>
                <span className="flex-1 whitespace-nowrap">{item.label}</span>
                {item.shortcut && <span className="pl-6 text-2xs text-muted whitespace-nowrap">{item.shortcut}</span>}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};
