import React, { useEffect, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorToastProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  autoDismiss?: number;
}

export function ErrorToast({ message, onRetry, onDismiss, autoDismiss = 8000 }: ErrorToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (autoDismiss > 0) {
      const timer = setTimeout(() => { setVisible(false); onDismiss?.(); }, autoDismiss);
      return () => clearTimeout(timer);
    }
  }, [autoDismiss, onDismiss]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm animate-slide-up">
      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start gap-3 shadow-lg backdrop-blur-md">
        <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-red-400">{message}</p>
          <div className="flex gap-3 mt-2">
            {onRetry && (
              <button onClick={onRetry} className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors">
                <RefreshCw className="w-3 h-3" /> Retry
              </button>
            )}
            {onDismiss && (
              <button onClick={() => { setVisible(false); onDismiss(); }} className="text-xs text-gray-500 hover:text-gray-400">Dismiss</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
