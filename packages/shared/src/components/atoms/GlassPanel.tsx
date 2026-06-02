import { cn } from '../../utils/cn';

/**
 * GlassPanel — the foundational glassmorphic container.
 * Used for cards, sidebars, modals, and any surface needing the frosted glass effect.
 *
 * Variants:
 * - light: Sidebar, navigation panels (55% opacity, 12px blur)
 * - medium: Cards, dashboard widgets (65% opacity, 16px blur)
 * - heavy: Modals, critical overlays (80% opacity, 24px blur)
 */
export interface GlassPanelProps {
  children: React.ReactNode;
  variant?: 'light' | 'medium' | 'heavy';
  interactive?: boolean;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'aside' | 'nav' | 'header' | 'footer';
  onClick?: () => void;
}

export function GlassPanel({
  children,
  variant = 'medium',
  interactive = false,
  className,
  as: Tag = 'div',
  onClick,
}: GlassPanelProps) {
  const variants = {
    light: 'bg-glass-light backdrop-blur-glass-sm border border-glass-border',
    medium:
      'bg-glass-medium backdrop-blur-glass-md border border-glass-border',
    heavy:
      'bg-glass-heavy backdrop-blur-glass-xl border border-glass-border',
  };

  return (
    <Tag
      className={cn(
        'rounded-lg shadow-glass-md shadow-inner-glass',
        variants[variant],
        interactive &&
          'cursor-pointer transition-all duration-200 hover:border-glass-border-hover hover:shadow-glass-lg hover:-translate-y-0.5',
        className
      )}
      onClick={onClick}
    >
      {children}
    </Tag>
  );
}
