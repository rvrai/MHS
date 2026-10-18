import { useEffect, useRef } from 'react';

/**
 * Modal — accessible dialog (customer-native styling).
 * role="dialog", aria-modal, Escape-to-close, focus moved into dialog.
 */
export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  titleId?: string;
  children: React.ReactNode;
}

export function Modal({ open, onClose, title, titleId, children }: ModalProps) {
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-glass-border bg-gray-900 p-6 shadow-2xl outline-none"
      >
        <h2 id={id} className="text-xl font-bold text-white mb-3">
          {title}
        </h2>
        <div className="text-gray-300">{children}</div>
      </div>
    </div>
  );
}
