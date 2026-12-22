import React, { useLayoutEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { MenuItem } from '../../services/contextMenu';

interface MenuListProps {
  items: MenuItem[];
  x: number;
  y: number;
  onClose: () => void;
  /** Set on submenus: goes back to the parent menu, whose left edge is used when there is no room on the right */
  onBack?: () => void;
  flipX?: number;
}

const MARGIN = 8;
const buttonsIn = (list: HTMLElement | null) =>
  Array.from(list?.querySelectorAll<HTMLButtonElement>(':scope > div > button:not(:disabled)') ?? []);

export const MenuList: React.FC<MenuListProps> = ({ items, x, y, onClose, onBack, flipX }) => {
  const listRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ left: x, top: y });
  const [submenu, setSubmenu] = useState<{ item: MenuItem; rect: DOMRect } | null>(null);

  useLayoutEffect(() => {
    const { width, height } = listRef.current!.getBoundingClientRect();
    const overflowsRight = x + width > window.innerWidth - MARGIN;
    const left = !overflowsRight ? x : flipX !== undefined ? flipX - width : window.innerWidth - width - MARGIN;
    setPosition({ left: Math.max(MARGIN, left), top: Math.max(MARGIN, Math.min(y, window.innerHeight - height - MARGIN)) });
    buttonsIn(listRef.current)[0]?.focus();
  }, [x, y, flipX]);

  const activate = (item: MenuItem, button: HTMLElement) => {
    if (item.submenu) {
      setSubmenu({ item, rect: button.getBoundingClientRect() });
      return;
    }
    onClose();
    item.action?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const buttons = buttonsIn(listRef.current);
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') buttons[(index + 1) % buttons.length]?.focus();
    else if (e.key === 'ArrowUp') buttons[(index - 1 + buttons.length) % buttons.length]?.focus();
    else if (e.key === 'ArrowRight') buttons[index]?.getAttribute('aria-haspopup') && buttons[index].click();
    else if (e.key === 'ArrowLeft' && onBack) onBack();
    else if (e.key === 'Escape') (onBack ?? onClose)();
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <>
      <div
        ref={listRef}
        role="menu"
        style={position}
        onKeyDown={handleKeyDown}
        className="no-print fixed z-50 w-56 py-1 rounded-md shadow-2xl text-xs select-none bg-white dark:bg-raised border border-neutral-200 dark:border-line text-neutral-700 dark:text-neutral-200"
      >
        {items.map((item) => (
          <div key={item.id}>
            {item.dividerBefore && <div className="h-px my-1 bg-neutral-200 dark:bg-line" />}
            <button
              role="menuitem"
              disabled={item.disabled}
              aria-haspopup={item.submenu ? 'menu' : undefined}
              onClick={(e) => activate(item, e.currentTarget)}
              onMouseEnter={(e) => {
                e.currentTarget.focus();
                setSubmenu(item.submenu ? { item, rect: e.currentTarget.getBoundingClientRect() } : null);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-left outline-none focus:bg-blue-50 dark:focus:bg-hover disabled:opacity-40"
            >
              <span className="w-3.5 shrink-0">{item.icon}</span>
              <span className="flex-1 truncate">{item.label}</span>
              {item.shortcut && <span className="text-2xs text-muted font-mono">{item.shortcut}</span>}
              {item.submenu && <ChevronRight className="w-3 h-3 text-muted" />}
            </button>
          </div>
        ))}
      </div>
      {submenu?.item.submenu && (
        <MenuList
          key={submenu.item.id}
          items={submenu.item.submenu}
          x={submenu.rect.right}
          y={submenu.rect.top - 4}
          flipX={submenu.rect.left}
          onClose={onClose}
          onBack={() => setSubmenu(null)}
        />
      )}
    </>
  );
};
