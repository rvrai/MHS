import { Link } from 'react-router-dom';
import { usePageTitle } from '@mhs/shared';

/**
 * NotFoundPage — custom 404 with a clear, accessible path back home.
 */
export default function NotFoundPage() {
  usePageTitle('Page Not Found');

  return (
    <main id="main-content" className="min-h-screen bg-void flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <p className="text-6xl font-bold text-accent" aria-hidden="true">404</p>
        <h1 className="text-2xl font-bold text-white mt-4">Page not found</h1>
        <p className="text-gray-400 mt-2">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-block mt-6 px-6 py-2.5 bg-gradient-to-r from-accent to-cyan-600 text-white rounded-lg font-medium text-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-accent/40"
        >
          Go to home
        </Link>
      </div>
    </main>
  );
}
