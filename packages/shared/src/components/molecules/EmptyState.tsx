import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction, className = '' }: EmptyStateProps) {
  return (
    <div className={`text-center py-16 ${className}`}>
      {Icon && <Icon className="w-12 h-12 text-gray-600 mx-auto mb-3" />}
      <h3 className="text-gray-400 text-base font-medium">{title}</h3>
      {description && <p className="text-gray-500 text-sm mt-1 max-w-sm mx-auto">{description}</p>}
      {actionLabel && onAction && (
        <button onClick={onAction} className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-500 transition-colors">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
