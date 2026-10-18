import { useEffect, useRef } from 'react';
import { cn } from '../../utils/cn';

/**
 * Modal — accessible dialog used for the "ThanQ" confirmation and any
 * lightweight confirmation/acknowledgement surface.
 *
 * Accessibility:
 * - role="dialog" + aria-modal="true"
 * - aria-labelledby wired to the title
 * - Escape key closes
 * - focus moves into the dialog on open
 */
export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  titleId?: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({ open, onClose, title, titleId, children, className }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const id = titleId || 'mhs-modal-title';

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'w-full max-w-md rounded-2xl border border-glass-border bg-bg-surface p-6 shadow-glass-xl outline-none animate-modal-in',
          className
        )}
      >
        <h2 id={id} className="text-xl font-bold text-white mb-3">
          {title}
        </h2>
        <div className="text-text-secondary">{children}</div>
      </div>
    </div>
  );
}
