import { useState } from 'react';
import { cn } from '../../utils/cn';

/**
 * DashboardShell — the main layout wrapper shared across all 4 panels.
 *
 * Structure:
 * ┌──────────────────────────────────────────────┐
 * │  TOP BAR: Logo | Breadcrumbs | Actions | Profile │
 * ├──────────┬───────────────────────────────────┤
 * │  SIDEBAR │         MAIN CONTENT              │
 * │  (glass) │                                   │
 * └──────────┴───────────────────────────────────┘
 *
 * Props allow each panel to customize:
 * - Top bar content (breadcrumbs, actions)
 * - Sidebar navigation
 * - Main content area
 * - Impersonation banner visibility
 */
export interface DashboardShellProps {
  /** Panel logo or branding element */
  logo?: React.ReactNode;
  /** Breadcrumb navigation */
  breadcrumbs?: React.ReactNode;
  /** Top bar action buttons (search, notifications, etc.) */
  topBarActions?: React.ReactNode;
  /** User profile dropdown */
  profileSection?: React.ReactNode;
  /** Sidebar navigation content */
  sidebar: React.ReactNode;
  /** Main content area */
  children: React.ReactNode;
  /** Impersonation banner — shown when Super Admin is impersonating */
  impersonationBanner?: React.ReactNode;
  /** Panel accent color for sidebar border */
  accentColor?: string;
  /** Whether sidebar is collapsible */
  collapsible?: boolean;
  className?: string;
}

export function DashboardShell({
  logo,
  breadcrumbs,
  topBarActions,
  profileSection,
  sidebar,
  children,
  impersonationBanner,
  accentColor = 'border-primary',
  collapsible = true,
  className,
}: DashboardShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className={cn('h-screen flex flex-col bg-bg-void', className)}>
      {/* === Impersonation Banner === */}
      {impersonationBanner && (
        <div className="flex-shrink-0">{impersonationBanner}</div>
      )}

      {/* === Top Bar === */}
      <header className="flex-shrink-0 h-14 bg-bg-deep/80 backdrop-blur-glass-md border-b border-glass-border flex items-center px-4 gap-4 z-20">
        {/* Collapse toggle */}
        {collapsible && (
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 rounded-md text-text-tertiary hover:text-text-primary hover:bg-glass-light transition-colors"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}

        {/* Logo */}
        {logo && <div className="flex-shrink-0">{logo}</div>}

        {/* Breadcrumbs */}
        {breadcrumbs && (
          <nav className="flex-1 flex items-center text-sm text-text-secondary" aria-label="Breadcrumb">
            {breadcrumbs}
          </nav>
        )}

        <div className="flex-1" />

        {/* Top Bar Actions */}
        {topBarActions && (
          <div className="flex items-center gap-2">{topBarActions}</div>
        )}

        {/* Profile Section */}
        {profileSection && (
          <div className="flex-shrink-0">{profileSection}</div>
        )}
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* === Sidebar === */}
        <aside
          className={cn(
            'flex-shrink-0 bg-glass-light backdrop-blur-glass-md border-r border-glass-border transition-all duration-300 overflow-y-auto',
            accentColor && `border-r-2 ${accentColor}`,
            sidebarCollapsed ? 'w-16' : 'w-64'
          )}
        >
          {sidebar}
        </aside>

        {/* === Main Content === */}
        <main className="flex-1 overflow-y-auto bg-bg-void">
          <div className="p-6">{children}</div>
        </main>
      </div>

      {/* === Status Bar === */}
      <footer className="flex-shrink-0 h-7 bg-bg-deep border-t border-glass-border flex items-center px-4 text-xs text-text-tertiary gap-4">
        <span>MHS v0.1.0</span>
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-success" />
          Connected
        </span>
      </footer>
    </div>
  );
}
