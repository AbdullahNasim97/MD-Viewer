import { useEffect, useRef } from 'react';

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), select, textarea, a[href], [tabindex]:not([tabindex="-1"])';

/** Escape closes a dialog, Tab stays inside it, and focus goes back to where it was */
export function useDialogKeyboard(isOpen: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    // React has already focused a field marked autoFocus
    const previous = dialog.contains(document.activeElement) ? null : (document.activeElement as HTMLElement | null);
    if (previous) dialog.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
      } else if (e.key === 'Tab') {
        const items = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((item) => item.offsetParent);
        const [first, last] = [items[0], items.at(-1)];
        const isLeaving = e.shiftKey ? [first, dialog].includes(document.activeElement as HTMLDivElement) : document.activeElement === last;
        if (!isLeaving && dialog.contains(document.activeElement)) return;
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (previous?.isConnected) previous.focus();
    };
  }, [isOpen]);

  return dialogRef;
}
