import { ReactNode } from 'react';

/**
 * LegalLayout — shared layout for Privacy Policy, Terms of Service,
 * Refund Policy and Cookie Policy. Readable, screen-reader-friendly structure.
 */
export function LegalLayout({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <main id="main-content" className="min-h-screen bg-void">
      <article className="max-w-3xl mx-auto py-10 px-6">
        <header className="mb-8 border-b border-gray-800 pb-6">
          <h1 className="text-3xl font-bold text-white">{title}</h1>
          <p className="text-gray-500 text-sm mt-2">
            Last updated: <time dateTime={updated}>{updated}</time>
          </p>
        </header>
        <div className="text-gray-300 space-y-6 leading-relaxed">{children}</div>
      </article>
    </main>
  );
}
