import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { IconButton } from './IconButton';

export type ModalDialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ModalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: ModalDialogSize;
  className?: string;
}

export const ModalDialog: React.FC<ModalDialogProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  size = 'md',
  className = '',
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md w-full',
    md: 'max-w-xl w-full',
    lg: 'max-w-3xl w-full',
    xl: 'max-w-4xl w-full',
    full: 'max-w-[95vw] w-full h-[90vh]',
  }[size];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 dark:bg-black/65 backdrop-blur-xs select-none animate-fadeIn"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`bg-white dark:bg-[#13161c] border border-neutral-200/90 dark:border-neutral-800 shadow-2xl rounded-lg overflow-hidden flex flex-col max-h-[90vh] transition-all transform animate-scaleUp text-neutral-900 dark:text-neutral-100 ${sizeClasses} ${className}`}>
        {(title || icon) && (
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-200/70 dark:border-neutral-800/80 shrink-0 bg-neutral-50/50 dark:bg-[#161a22]/50">
            <div className="flex items-center space-x-2.5 min-w-0 flex-1">
              {icon && <span className="text-neutral-500 dark:text-neutral-400 shrink-0">{icon}</span>}
              <div className="min-w-0 flex-1">
                {title && <h3 className="text-sm font-semibold text-neutral-900 dark:text-white truncate">{title}</h3>}
                {subtitle && <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">{subtitle}</p>}
              </div>
            </div>
            <IconButton icon={<X className="w-4 h-4 stroke-[1.75]" />} size="sm" variant="ghost" onClick={onClose} tooltip="Close (Esc)" />
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-5 text-xs text-neutral-700 dark:text-neutral-300">{children}</div>
        {footer && (
          <div className="flex items-center justify-end space-x-2 px-5 py-3 border-t border-neutral-200/70 dark:border-neutral-800/80 bg-neutral-50/50 dark:bg-[#161a22]/50 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
