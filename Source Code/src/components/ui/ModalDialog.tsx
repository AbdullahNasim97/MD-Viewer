import React, { useEffect, useId } from 'react';
import { X } from 'lucide-react';
import { IconButton } from './IconButton';

export interface ModalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZES = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-4xl' };
const BAR = 'shrink-0 flex items-center gap-2 px-5 bg-neutral-50 dark:bg-raised border-neutral-200 dark:border-line';

export const ModalDialog: React.FC<ModalDialogProps> = ({ isOpen, onClose, title, subtitle, icon, children, footer, size = 'md' }) => {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 dark:bg-black/65 backdrop-blur-xs select-none animate-fadeIn"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full ${SIZES[size]} max-h-[90vh] flex flex-col overflow-hidden rounded-lg shadow-2xl border border-neutral-200 dark:border-line bg-white dark:bg-surface text-neutral-900 dark:text-neutral-100 animate-scaleUp`}
      >
        <div className={`${BAR} py-3 border-b`}>
          {icon && <span className="shrink-0 text-muted">{icon}</span>}
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-sm font-semibold truncate">{title}</h2>
            {subtitle && <p className="text-2xs text-muted truncate mt-0.5">{subtitle}</p>}
          </div>
          <IconButton icon={<X className="w-4 h-4" />} onClick={onClose} tooltip="Close (Esc)" />
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto p-5 text-xs text-neutral-700 dark:text-neutral-300">{children}</div>
        {footer && <div className={`${BAR} justify-end py-3 border-t`}>{footer}</div>}
      </div>
    </div>
  );
};
