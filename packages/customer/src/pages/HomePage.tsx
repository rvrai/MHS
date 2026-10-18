import { Link } from 'react-router-dom';
import { siteData, usePageTitle, useDocumentMeta } from '@mhs/shared';

/**
 * HomePage — public landing page. Works without login so visitors can browse
 * sections and read the legal pages. Rendered at `/`.
 */
export default function HomePage() {
  usePageTitle();
  useDocumentMeta({ path: '/' });

  const featureSections = siteData.sections.filter(
    (s) => !['/', '/contact', '/privacy', '/terms', '/refunds', '/cookies'].includes(s.path)
  );

  return (
    <main id="main-content" className="min-h-screen bg-void">
      <section className="max-w-5xl mx-auto py-16 px-6 text-center">
        <h1 className="text-4xl font-bold text-white">{siteData.name}</h1>
        <p className="text-accent mt-2 font-medium">{siteData.tagline}</p>
        <p className="text-gray-400 mt-4 max-w-2xl mx-auto">{siteData.description}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/login"
            className="px-6 py-2.5 bg-gradient-to-r from-accent to-cyan-600 text-white rounded-lg font-medium text-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-accent/40"
          >
            Patient Login
          </Link>
          <Link
            to="/contact"
            className="px-6 py-2.5 border border-gray-700 text-gray-300 rounded-lg font-medium text-sm hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-accent/40"
          >
            Contact Us
          </Link>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-16">
        <h2 className="text-xl font-semibold text-white mb-4">Explore the portal</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {featureSections.map((section) => (
            <Link
              key={section.path}
              to={section.path}
              className="glass-light rounded-xl p-4 border border-glass-border hover:border-blue-500/50 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/40"
            >
              <span className="text-white font-medium">{section.title}</span>
              <p className="text-gray-500 text-sm mt-1">{section.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <footer className="border-t border-gray-800 py-8">
        <nav
          className="max-w-5xl mx-auto px-6 flex flex-wrap gap-4 text-sm text-gray-400"
          aria-label="Legal"
        >
          <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-white">Terms of Service</Link>
          <Link to="/refunds" className="hover:text-white">Refund Policy</Link>
          <Link to="/cookies" className="hover:text-white">Cookie Policy</Link>
        </nav>
      </footer>
    </main>
  );
}
