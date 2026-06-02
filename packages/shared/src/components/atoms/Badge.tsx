import { cn } from '../../utils/cn';

/**
 * Badge component for status indicators, tags, and labels.
 * Semantic variants: success, error, warning, info, neutral.
 * Size variants: sm, md, lg.
 * Patient alert variants: critical, high, medium, low.
 */
export interface BadgeProps {
  children: React.ReactNode;
  variant?:
    | 'success'
    | 'error'
    | 'warning'
    | 'info'
    | 'neutral'
    | 'critical'
    | 'high'
    | 'medium'
    | 'low';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean; // Show a status dot before the label
  className?: string;
}

export function Badge({
  children,
  variant = 'neutral',
  size = 'md',
  dot = false,
  className,
}: BadgeProps) {
  const variantStyles = {
    success:
      'bg-success-muted text-success border border-success/20',
    error: 'bg-error-muted text-error border border-error/20',
    warning:
      'bg-warning-muted text-warning border border-warning/20',
    info: 'bg-info-muted text-info border border-info/20',
    neutral:
      'bg-glass-light text-text-secondary border border-glass-border',
    critical:
      'bg-error/20 text-error border border-error/30 font-bold',
    high: 'bg-orange-500/20 text-orange-500 border border-orange-500/30 font-semibold',
    medium:
      'bg-warning-muted text-warning border border-warning/20 font-medium',
    low: 'bg-accent/20 text-accent border border-accent/20',
  };

  const sizeStyles = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-2.5 py-1 gap-1.5',
    lg: 'text-base px-3 py-1.5 gap-2',
  };

  const dotColors = {
    success: 'bg-success',
    error: 'bg-error',
    warning: 'bg-warning',
    info: 'bg-info',
    neutral: 'bg-text-tertiary',
    critical: 'bg-error',
    high: 'bg-orange-500',
    medium: 'bg-warning',
    low: 'bg-accent',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      {dot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full', dotColors[variant])}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
