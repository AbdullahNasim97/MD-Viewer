import React, { useEffect, useRef, useState } from 'react';

export interface MenuButtonItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  isActive?: boolean;
  dividerBefore?: boolean;
  onSelect: () => void;
}

interface MenuButtonProps {
  icon: React.ReactNode;
  tooltip: string;
  items: MenuButtonItem[];
}

/** Toolbar button that opens a short list of actions */
export const MenuButton: React.FC<MenuButtonProps> = ({ icon, tooltip, items }) => {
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

  return (
    <div ref={rootRef} className="relative no-drag">
      <button
        onClick={() => setIsOpen((open) => !open)}
        title={tooltip}
        aria-label={tooltip}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="flex items-center gap-0.5 p-1.5 rounded text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-hover"
      >
        {icon}
      </button>
      {isOpen && (
        <div role="menu" className="absolute right-0 mt-1 min-w-40 py-1 z-50 text-xs rounded-md shadow-xl animate-fadeIn bg-white dark:bg-raised border border-neutral-200 dark:border-line">
          {items.map((item) => (
            <React.Fragment key={item.id}>
              {item.dividerBefore && <div className="my-1 border-t border-neutral-200 dark:border-line" />}
              <button
                role="menuitem"
                onClick={() => {
                  setIsOpen(false);
                  item.onSelect();
                }}
                className={`w-full flex items-center gap-2 px-3 py-1.5 whitespace-nowrap hover:bg-neutral-100 dark:hover:bg-hover ${
                  item.isActive ? 'font-semibold text-blue-600 dark:text-blue-400' : 'text-neutral-700 dark:text-neutral-300'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};
