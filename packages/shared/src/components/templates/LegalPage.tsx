import { ReactNode } from 'react';

/**
 * LegalPage — shared layout template for Privacy Policy, Terms of Service,
 * Refund Policy and Cookie Policy. Provides a consistent, readable,
 * screen-reader-friendly document structure.
 */
export interface LegalPageProps {
  title: string;
  updated: string;
  children: ReactNode;
}

export function LegalPage({ title, updated, children }: LegalPageProps) {
  return (
    <article className="max-w-3xl mx-auto py-10 px-6">
      <header className="mb-8 border-b border-glass-border pb-6">
        <h1 className="text-3xl font-bold text-white">{title}</h1>
        <p className="text-text-tertiary text-sm mt-2">
          Last updated: <time dateTime={updated}>{updated}</time>
        </p>
      </header>
      <div className="text-text-secondary space-y-6 leading-relaxed">{children}</div>
    </article>
  );
}
